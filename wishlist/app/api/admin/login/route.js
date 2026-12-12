import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, adminConfigured, cookieOptions, newSessionToken, verifyPassword } from '@/lib/auth';
import { readJson, clientIp } from '@/lib/request';
import { turnstileOn, verifyTurnstile } from '@/lib/turnstile';

export const runtime = 'nodejs';

const attempts = new Map();

export async function POST(req) {
  if (!adminConfigured()) {
    return NextResponse.json({ ok: false, message: 'ADMIN_PASSWORD is not set on the server yet.' }, { status: 503 });
  }
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter(t => now - t < 15 * 60 * 1000);
  if (recent.length >= 10) {
    return NextResponse.json({ ok: false, message: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  }
  const body = await readJson(req, { maxBytes: 2048 });
  if (!body.ok) return body.response;
  // The human check comes first: a bot is turned away before the password is looked at.
  if (turnstileOn() && !(await verifyTurnstile(body.data.turnstileToken, { action: 'admin-login', ip }))) {
    recent.push(now);
    attempts.set(ip, recent);
    return NextResponse.json({ ok: false, message: 'The security check did not pass. Wait for it to finish, then try again.', check: true }, { status: 403 });
  }
  const password = typeof body.data.password === 'string' && body.data.password.length <= 200 ? body.data.password : '';
  let tag;
  try {
    tag = await verifyPassword(password);
  } catch (err) {
    console.error('[admin] sign in failed:', err);
    return NextResponse.json({ ok: false, message: 'Could not reach the database. Check MONGODB_CONNECTION_STRING and try again.' }, { status: 503 });
  }
  if (!tag) {
    recent.push(now);
    attempts.set(ip, recent);
    return NextResponse.json({ ok: false, message: 'That password is not correct.' }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, newSessionToken(tag), cookieOptions);
  return res;
}
