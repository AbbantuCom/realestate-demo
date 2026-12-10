import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE, MIN_PASSWORD, adminSession, cookieOptions, isSetupPassword, newSessionToken, setOwnPassword, verifyPassword,
} from '@/lib/auth';
import { readJson, clientIp } from '@/lib/request';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const attempts = new Map();
const fail = (status, message, field) => NextResponse.json({ ok: false, message, field }, { status });

export async function POST(req) {
  const session = await adminSession();
  if (!session) return fail(401, 'Please sign in again.');

  const ip = clientIp(req);
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter(t => now - t < 15 * 60 * 1000);
  if (recent.length >= 10) return fail(429, 'Too many attempts. Try again in 15 minutes.');

  const body = await readJson(req, { maxBytes: 2048 });
  if (!body.ok) return body.response;
  const str = v => (typeof v === 'string' ? v : '');
  const current = str(body.data.current), next = str(body.data.next), confirm = str(body.data.confirm);
  if (current.length > 200) return fail(400, 'Your current password is not correct.', 'current');
  if (typeof next !== 'string' || next.length < MIN_PASSWORD) return fail(400, `Use at least ${MIN_PASSWORD} characters.`, 'next');
  if (next.length > 200) return fail(400, 'Use 200 characters or fewer.', 'next');
  if (next !== confirm) return fail(400, 'The two new passwords do not match.', 'confirm');
  if (isSetupPassword(next)) return fail(400, 'Choose a password different from the setup password.', 'next');

  try {
    if (!(await verifyPassword(current))) {
      recent.push(now);
      attempts.set(ip, recent);
      return fail(400, 'Your current password is not correct.', 'current');
    }
    if (await verifyPassword(next)) return fail(400, 'That is already your password. Choose a new one.', 'next');
    const tag = await setOwnPassword(next);
    attempts.delete(ip);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, newSessionToken(tag), cookieOptions);
    return res;
  } catch (err) {
    console.error('[admin] password change failed:', err);
    return fail(503, 'Could not save the new password. Check the database connection and try again.');
  }
}
