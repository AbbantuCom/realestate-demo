import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { readJson, isObjectIdString } from '@/lib/request';
import { isAdmin } from '@/lib/auth';
import { getCollection, getMessages, getDemoEmails, serialize } from '@/lib/mongodb';
import { validateEmail, renderDemoEmail, usesDemoLink, demoLinkFor, MAX_RECIPIENTS } from '@/lib/demoEmail';
import { keepUsedTemplate } from '@/lib/emailTemplates';
import { EMAIL_RE, cleanLine } from '@/lib/fields';
import { sendEmail, resendInfo } from '@/lib/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

// A ceiling per server instance so a mistake cannot send hundreds of emails
// (Resend also has its own daily and monthly limits per plan).
const HOURLY_CAP = 150;
const sentTimes = [];
function capLeft() {
  const hourAgo = Date.now() - 3600e3;
  while (sentTimes.length && sentTimes[0] < hourAgo) sentTimes.shift();
  return HOURLY_CAP - sentTimes.length;
}

// Resend's own message, with a plain-language hint for the usual causes.
function explainResend(res) {
  const msg = String(res.error || 'Sending failed.').slice(0, 300);
  if (res.status === 401) return 'Resend refused the API key. Check RESEND_API_KEY.';
  if (res.status === 403 && /verify a domain|testing emails|own email/i.test(msg)) return `${msg} Until a domain is verified in Resend, emails only reach the address you signed up to Resend with.`;
  if (res.status === 403 && /domain/i.test(msg)) return `${msg} The From address must be on a domain verified in Resend (Resend > Domains).`;
  if (res.status === 429) return 'Resend says too many emails were sent too quickly or the plan limit is reached. Try again later.';
  return msg;
}

// The button's address, kept in the history.
const buttonTarget = t => (t.buttonLink === 'demo' ? demoLinkFor(t) : t.buttonLink === 'custom' ? t.buttonUrl : t.buttonLink === 'contact' ? `mailto:${t.contactEmail}` : '');

const bad = (message, status = 400, extra = {}) => NextResponse.json({ ok: false, message, ...extra }, { status });

export async function POST(req) {
  if (!(await isAdmin())) return bad('Please sign in again.', 401);
  const parsed = await readJson(req, { maxBytes: 64 * 1024 });
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;

  // { shared, template }: the shared settings (demo link, sender name, contact email) and the email to send.
  const { shared, template, errors } = validateEmail(body.shared || {}, body.template || {});
  if (Object.keys(errors).length) return bad('Check the highlighted fields.', 400, { errors });
  const mailData = { ...shared, ...template };
  const withDemo = usesDemoLink(template);

  const test = body.test === true;
  if (!Array.isArray(body.recipients) || !body.recipients.length) return bad('Choose at least one person to send to.');
  if (body.recipients.length > MAX_RECIPIENTS) return bad(`Send to at most ${MAX_RECIPIENTS} people at a time.`);
  const seen = new Set(), recipients = [];
  for (const r of body.recipients) {
    if (!r || typeof r !== 'object') return bad('One of the recipients could not be read.');
    const email = cleanLine(r.email).toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 160) return bad(`This is not a valid email address: ${String(r.email || '').slice(0, 80)}`);
    if (seen.has(email)) continue;
    seen.add(email);
    recipients.push({
      email,
      name: cleanLine(r.name).slice(0, 100),
      company: cleanLine(r.company).slice(0, 120),
      entryId: isObjectIdString(r.entryId) ? r.entryId : null,
      messageId: isObjectIdString(r.messageId) ? r.messageId : null,
    });
  }
  if (test && recipients.length !== 1) return bad('A test goes to one address.');

  const sender = resendInfo();
  if (!sender.configured) return bad('Sending from the dashboard needs RESEND_API_KEY. Use "Send with Gmail" instead, or add the key and restart.', 503);
  if (!EMAIL_RE.test(sender.fromEmail)) return bad(`${sender.fromSetting} does not hold a valid sending address. Set it like: WeGaat <invite@wegaat.com>`, 503);
  if (capLeft() < recipients.length) return bad(`That would pass the limit of ${HOURLY_CAP} emails an hour. Try again later or send to fewer people.`, 429);

  // Keep the email that was used, so the dashboard opens with it next time.
  const settings = await keepUsedTemplate(shared, template);

  const siteUrl = (process.env.SITE_URL || '').replace(/\/$/, '');
  const log = await getDemoEmails();
  const entries = await getCollection();
  const messages = await getMessages();
  const results = [], records = [];

  for (const r of recipients) {
    const mail = renderDemoEmail(mailData, r, { siteUrl });
    const subject = test ? `[Test] ${mail.subject}` : mail.subject;
    sentTimes.push(Date.now());
    // Resend allows a few requests a second; a short pause keeps a batch under that.
    if (results.length) await new Promise(ok => setTimeout(ok, 550));
    const res = await sendEmail({
      // The address always comes from RESEND_INVITE_FROM; only the display name can change here.
      from: `"${shared.fromName || sender.fromName || 'WeGaat'}" <${sender.fromEmail}>`,
      replyTo: shared.contactEmail,
      to: [r.email], subject, html: mail.html, text: mail.text,
    });
    const now = new Date();
    const record = {
      email: r.email, name: r.name, company: r.company, entryId: r.entryId, messageId: r.messageId,
      templateId: template.id, templateName: template.name, subject, link: buttonTarget(mailData), demoLink: withDemo ? demoLinkFor(mailData) : null,
      fromEmail: sender.fromEmail, contactEmail: shared.contactEmail, test,
      status: res.ok ? 'sent' : 'failed', error: res.ok ? null : explainResend(res), createdAt: now, via: 'resend', resendId: res.ok ? res.id : null,
    };
    const ins = await log.insertOne(record);
    records.push(serialize({ ...record, _id: ins.insertedId }));
    if (res.ok && !test) {
      // Every email is remembered as the last one sent; one with the demo link also counts as "demo sent".
      const last = { lastEmailAt: now, lastEmailName: template.name, updatedAt: now };
      const mark = withDemo ? { $set: { ...last, demoSentAt: now }, $inc: { demoSentCount: 1 } } : { $set: last };
      if (r.entryId) await entries.updateOne({ _id: new ObjectId(r.entryId) }, mark);
      if (r.messageId) await messages.updateOne({ _id: new ObjectId(r.messageId) }, mark);
    }
    results.push({ email: r.email, ok: res.ok, error: res.ok ? null : explainResend(res) });
    // Stop early when the key itself is the problem or Resend cannot be reached; every other send would fail the same way.
    if (!res.ok && (res.status === 401 || res.status === 0)) break;
  }

  const sent = results.filter(x => x.ok).length;
  return NextResponse.json({ ok: sent > 0, sent, failed: results.length - sent, skipped: recipients.length - results.length, results, records, settings, usesDemo: withDemo,
    message: sent ? null : (results[0] && results[0].error) || 'Nothing was sent.' }, { status: 200 });
}
