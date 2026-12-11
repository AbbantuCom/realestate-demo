import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { readJson, isObjectIdString } from '@/lib/request';
import { isAdmin } from '@/lib/auth';
import { getCollection, getMessages, getDemoEmails, serialize } from '@/lib/mongodb';
import { isWebLink, MAX_RECIPIENTS } from '@/lib/demoEmail';
import { EMAIL_RE, cleanLine } from '@/lib/fields';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const METHODS = { app: 'Email app', gmail: 'Gmail' };
const bad = (message, status = 400) => NextResponse.json({ ok: false, message }, { status });

// Records that an email (the demo link email or another) was opened in your own email app (mailto or Gmail) for these people.
// The dashboard cannot see whether you then pressed Send, so this is kept apart from "sent".
export async function POST(req) {
  if (!(await isAdmin())) return bad('Please sign in again.', 401);
  const parsed = await readJson(req, { maxBytes: 32 * 1024 });
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;
  const method = typeof body.method === 'string' && METHODS[body.method] ? body.method : null;
  if (!method) return bad('Unknown method.');
  const subject = cleanLine(body.subject).slice(0, 200);
  const templateId = typeof body.templateId === 'string' && /^[a-z0-9_-]{1,40}$/i.test(body.templateId) ? body.templateId : null;
  const templateName = cleanLine(body.templateName).slice(0, 60);
  // The button's address: the demo link, another web link, a mailto: to the contact email, or none.
  const rawLink = cleanLine(body.link || body.demoLink).slice(0, 500);
  const link = isWebLink(rawLink) || /^mailto:[^\s]+$/i.test(rawLink) ? rawLink : '';
  if (rawLink && !link) return bad('The link is not valid.');
  const withDemo = body.usesDemo === true || (!templateId && Boolean(link));
  if (withDemo && !isWebLink(link)) return bad('The demo link is not valid.');
  if (!Array.isArray(body.recipients) || !body.recipients.length || body.recipients.length > MAX_RECIPIENTS) return bad('Choose between 1 and 30 people.');

  const log = await getDemoEmails(), entries = await getCollection(), messages = await getMessages();
  const now = new Date(), records = [];
  for (const r of body.recipients) {
    const email = cleanLine(r && r.email).toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 160) return bad('One of the addresses is not valid.');
    const rec = {
      email, name: cleanLine(r.name).slice(0, 100), company: cleanLine(r.company).slice(0, 120),
      entryId: isObjectIdString(r.entryId) ? r.entryId : null, messageId: isObjectIdString(r.messageId) ? r.messageId : null,
      templateId, templateName, subject, link, demoLink: withDemo ? link : null, fromEmail: null, test: false, status: 'opened', method, error: null, createdAt: now,
    };
    const ins = await log.insertOne(rec);
    records.push(serialize({ ...rec, _id: ins.insertedId }));
    if (!withDemo) continue;
    const mark = { $set: { demoOpenedAt: now, updatedAt: now } };
    if (rec.entryId) await entries.updateOne({ _id: new ObjectId(rec.entryId) }, mark);
    if (rec.messageId) await messages.updateOne({ _id: new ObjectId(rec.messageId) }, mark);
  }
  return NextResponse.json({ ok: true, records });
}
