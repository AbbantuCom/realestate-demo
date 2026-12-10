import { NextResponse } from 'next/server';
import { validateEntry } from '@/lib/fields';
import { getCollection } from '@/lib/mongodb';
import { notifyOwner, confirmToApplicant } from '@/lib/email';
import { readJson, clientIp } from '@/lib/request';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Light spam protection: a few submissions per address per 10 minutes, per server instance.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}

export async function POST(req) {
  const body = await readJson(req);
  if (!body.ok) return body.response;
  const raw = body.data;

  // Honeypot: real people never see or fill this field.
  if (typeof raw.nickname === 'string' && raw.nickname.trim()) return NextResponse.json({ ok: true, updated: false });

  const ip = clientIp(req);
  if (limited(ip)) {
    return NextResponse.json({ ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' }, { status: 429 });
  }

  const { data, errors } = validateEntry(raw);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, message: 'Please check the highlighted fields.', errors }, { status: 422 });
  }

  const now = new Date();
  const source = raw.source === 'demo' ? 'demo' : 'website';
  let updated = false, entry;
  try {
    const col = await getCollection();
    const existing = await col.findOne({ email: data.email });
    if (existing) {
      updated = true;
      await col.updateOne({ _id: existing._id }, { $set: { ...data, updatedAt: now }, $inc: { submissions: 1 } });
      entry = { ...existing, ...data, source: existing.source };
    } else {
      entry = { ...data, source, status: 'new', notes: '', submissions: 1, createdAt: now, updatedAt: now };
      try {
        const r = await col.insertOne(entry);
        entry._id = r.insertedId;
      } catch (err) {
        if (err.code !== 11000) throw err; // a double click raced us; treat as an update
        updated = true;
      }
    }

    const [owner] = await Promise.all([notifyOwner(entry, { updated }), updated ? null : confirmToApplicant(entry)]);
    if (!owner.ok) console.warn('[wishlist] owner notification not sent:', owner.skipped || owner.error);
    if (entry._id) await col.updateOne({ _id: entry._id }, { $set: { notified: Boolean(owner.ok), notifyError: owner.ok ? null : owner.skipped || owner.error } });
  } catch (err) {
    console.error('[wishlist] save failed:', err);
    return NextResponse.json({ ok: false, message: 'We could not save your request just now. Please try again in a moment.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, updated });
}
