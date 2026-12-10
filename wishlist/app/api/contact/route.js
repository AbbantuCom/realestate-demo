import { NextResponse } from 'next/server';
import { validateContact } from '@/lib/fields';
import { getMessages } from '@/lib/mongodb';
import { notifyMessage } from '@/lib/email';
import { readJson, clientIp } from '@/lib/request';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// A few messages per address per 10 minutes, per server instance.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

export async function POST(req) {
  const body = await readJson(req);
  if (!body.ok) return body.response;
  const raw = body.data;

  // Honeypot: real people never see or fill this field.
  if (typeof raw.nickname === 'string' && raw.nickname.trim()) return NextResponse.json({ ok: true });

  if (limited(clientIp(req))) {
    return NextResponse.json({ ok: false, message: 'Too many messages. Please wait a few minutes and try again.' }, { status: 429 });
  }

  const { data, errors } = validateContact(raw);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, message: 'Please check the highlighted fields.', errors }, { status: 422 });
  }

  const now = new Date();
  const msg = { ...data, source: raw.source === 'demo' ? 'demo' : 'website', status: 'new', notes: '', createdAt: now, updatedAt: now };
  try {
    const col = await getMessages();
    const r = await col.insertOne(msg);
    const sent = await notifyMessage(msg);
    if (!sent.ok) console.warn('[contact] team notification not sent:', sent.skipped || sent.error);
    await col.updateOne({ _id: r.insertedId }, { $set: { notified: Boolean(sent.ok), notifyError: sent.ok ? null : sent.skipped || sent.error } });
  } catch (err) {
    console.error('[contact] save failed:', err);
    return NextResponse.json({ ok: false, message: 'We could not send your message just now. Please try again in a moment.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
