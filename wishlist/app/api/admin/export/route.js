import { isAdmin } from '@/lib/auth';
import { getCollection, getMessages } from '@/lib/mongodb';
import { typeLabel, statusLabel, topicLabel, messageStatusLabel } from '@/lib/fields';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COLUMNS = [
  ['Joined', e => new Date(e.createdAt).toISOString().slice(0, 16).replace('T', ' ')],
  ['Status', e => statusLabel(e.status)],
  ['Business type', e => typeLabel(e.businessType)],
  ['Company', e => e.companyName],
  ['Contact person', e => e.contactName],
  ['Role', e => e.role],
  ['Email', e => e.email],
  ['Phone', e => e.phone],
  ['WhatsApp', e => (e.whatsappSame ? e.phone : e.whatsapp)],
  ['City', e => e.city],
  ['Country', e => e.country],
  ['Website or social', e => e.website],
  ['Would showcase', e => (e.showcase || []).join('; ')],
  ['Portfolio size', e => e.portfolio],
  ['Team size', e => e.teamSize],
  ['Wants to start', e => e.timeline],
  ['Reach by', e => e.contactMethod],
  ['Best time', e => e.contactTime],
  ['Heard from', e => e.heardFrom],
  ['Source', e => e.source],
  ['Message', e => e.message],
  ['Your notes', e => e.notes],
];

const MESSAGE_COLUMNS = [
  ['Received', m => new Date(m.createdAt).toISOString().slice(0, 16).replace('T', ' ')],
  ['Status', m => messageStatusLabel(m.status)],
  ['Topic', m => topicLabel(m.topic)],
  ['Name', m => m.name],
  ['Company', m => m.company],
  ['They are', m => m.senderRole],
  ['Email', m => m.email],
  ['Phone', m => m.phone],
  ['Reply by', m => m.contactMethod],
  ['Source', m => m.source],
  ['Message', m => m.message],
  ['Your notes', m => m.notes],
];

// Quotes every cell, and stops spreadsheet apps from treating a cell as a formula.
const cell = v => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req) {
  if (!(await isAdmin())) return new Response('Please sign in.', { status: 401 });
  const messages = new URL(req.url).searchParams.get('kind') === 'messages';
  const cols = messages ? MESSAGE_COLUMNS : COLUMNS;
  const col = messages ? await getMessages() : await getCollection();
  const list = await col.find({}).sort({ createdAt: -1 }).toArray();
  const csv = [cols.map(c => cell(c[0])).join(','), ...list.map(e => cols.map(c => cell(c[1](e))).join(','))].join('\r\n');
  const day = new Date().toISOString().slice(0, 10);
  return new Response('﻿' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="wegaat-${messages ? 'messages' : 'wishlist'}-${day}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
