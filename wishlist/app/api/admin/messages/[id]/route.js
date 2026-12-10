import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { readJson, sameOrigin, isObjectIdString } from '@/lib/request';
import { isAdmin } from '@/lib/auth';
import { getMessages, serialize } from '@/lib/mongodb';
import { MESSAGE_STATUSES, validateNotes } from '@/lib/fields';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function target(ctx) {
  const { id } = await ctx.params;
  return isObjectIdString(id) ? new ObjectId(id) : null;
}

export async function PATCH(req, ctx) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: 'Please sign in again.' }, { status: 401 });
  const _id = await target(ctx);
  if (!_id) return NextResponse.json({ ok: false, message: 'Unknown message.' }, { status: 404 });
  const parsed = await readJson(req, { maxBytes: 24 * 1024 });
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;
  const set = { updatedAt: new Date() };
  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !MESSAGE_STATUSES.some(s => s.value === body.status)) return NextResponse.json({ ok: false, message: 'Unknown status.' }, { status: 400 });
    set.status = body.status;
  }
  if (body.notes !== undefined) {
    const notes = validateNotes(body.notes);
    if (notes.error) return NextResponse.json({ ok: false, message: notes.error }, { status: 400 });
    set.notes = notes.value;
  }
  if (Object.keys(set).length === 1) return NextResponse.json({ ok: false, message: 'Nothing to update.' }, { status: 400 });
  const col = await getMessages();
  const doc = await col.findOneAndUpdate({ _id }, { $set: set }, { returnDocument: 'after' });
  if (!doc) return NextResponse.json({ ok: false, message: 'Message not found.' }, { status: 404 });
  return NextResponse.json({ ok: true, entry: serialize(doc) });
}

export async function DELETE(req, ctx) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, message: 'This request is not allowed.' }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: 'Please sign in again.' }, { status: 401 });
  const _id = await target(ctx);
  if (!_id) return NextResponse.json({ ok: false, message: 'Unknown message.' }, { status: 404 });
  const col = await getMessages();
  const r = await col.deleteOne({ _id });
  return NextResponse.json({ ok: r.deletedCount === 1 });
}
