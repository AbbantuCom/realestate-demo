import 'server-only';
import { typeLabel, topicLabel, CONTACT_METHODS, telDigits, waDigits } from './fields';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const siteUrl = () => (process.env.SITE_URL || '').replace(/\/$/, '');

const DEFAULT_FROM = 'WeGaat Wish List <onboarding@resend.dev>';
const resendBase = () => process.env.RESEND_API_BASE || 'https://api.resend.com';

/** Sends one email through Resend. `from` overrides RESEND_FROM. Returns { ok, id } or { ok: false, error, status }. */
export async function sendEmail({ to, subject, html, text, replyTo, from }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, skipped: 'RESEND_API_KEY is not set' };
  const sender = from || process.env.RESEND_FROM || DEFAULT_FROM;
  try {
    const res = await fetch(`${resendBase()}/emails`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: sender, to, subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(10000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: body.message || `Resend answered ${res.status}` };
    return { ok: true, id: body.id };
  } catch (err) {
    return { ok: false, status: 0, error: err.name === 'TimeoutError' ? 'Resend did not answer in time.' : err.message };
  }
}

/**
 * The sender for "Send demo" emails: RESEND_INVITE_FROM (for example "WeGaat <invite@wegaat.com>"),
 * or RESEND_FROM when that is not set. Split into name and address for the dashboard.
 * Kept on the server: the dashboard cannot choose a different sending address.
 */
export function resendInfo() {
  const invite = (process.env.RESEND_INVITE_FROM || '').trim();
  const raw = invite || (process.env.RESEND_FROM || DEFAULT_FROM).trim();
  const m = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return {
    configured: Boolean(process.env.RESEND_API_KEY),
    fromName: m ? m[1].trim() : '',
    fromEmail: (m ? m[2] : raw).trim().toLowerCase(),
    fromSetting: invite ? 'RESEND_INVITE_FROM' : 'RESEND_FROM',
  };
}

// The domains on the Resend account and whether each is verified, so the dashboard can say
// which From addresses will work. Needs a "full access" key; with a sending-only key this
// returns null and the dashboard simply does not show the check. Cached for 5 minutes.
const g = globalThis;
export async function resendDomains() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (g._wgDomains && g._wgDomains.key === key && Date.now() - g._wgDomains.at < 5 * 60e3) return g._wgDomains.list;
  let list = null;
  try {
    const res = await fetch(`${resendBase()}/domains`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const body = await res.json().catch(() => ({}));
      if (Array.isArray(body.data)) list = body.data.map(d => ({ name: String(d.name || '').toLowerCase(), status: String(d.status || '') })).filter(d => d.name);
    }
  } catch { list = null; }
  g._wgDomains = { key, at: Date.now(), list };
  return list;
}

function rows(entry) {
  const method = (CONTACT_METHODS.find(c => c.value === entry.contactMethod) || {}).label || entry.contactMethod;
  const wa = entry.whatsappSame ? `${entry.phone} (same as phone)` : entry.whatsapp;
  return [
    ['Business type', typeLabel(entry.businessType)],
    ['Company', entry.companyName],
    ['Contact person', entry.role ? `${entry.contactName}, ${entry.role}` : entry.contactName],
    ['Email', entry.email],
    ['Phone', entry.phone],
    ['WhatsApp', wa],
    ['Location', [entry.city, entry.country].filter(Boolean).join(', ')],
    ['Website or social', entry.website],
    ['Would showcase', (entry.showcase || []).join(', ')],
    ['Portfolio size', entry.portfolio],
    ['Team size', entry.teamSize],
    ['Wants to start', entry.timeline],
    ['Best way to reach', `${method}, ${entry.contactTime}`],
    ['Heard about WeGaat', entry.heardFrom],
    ['Came from', entry.source === 'demo' ? 'The WeGaat demo' : 'The wish list website'],
    ['Message', entry.message],
  ].filter(([, v]) => v);
}

export async function notifyOwner(entry, { updated = false } = {}) {
  const to = (process.env.NOTIFY_EMAIL || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!to.length) return { ok: false, skipped: 'NOTIFY_EMAIL is not set' };
  const list = rows(entry);
  const admin = siteUrl() ? `${siteUrl()}/admin` : '';
  const waNumber = waDigits(entry.whatsappSame ? entry.phone : entry.whatsapp || entry.phone);
  const subject = `${updated ? 'Updated' : 'New'} wish list request: ${entry.companyName} (${typeLabel(entry.businessType)})`;
  const btn = (href, label, dark) => `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:6px;font-weight:bold;text-decoration:none;font-size:14px;${dark ? 'background:#651F35;color:#ffffff' : 'background:#ffffff;color:#651F35;border:1px solid #651F35'}">${esc(label)}</a>`;
  const html = `<!doctype html><html><body style="margin:0;background:#F4EEE5;font-family:Manrope,Arial,Helvetica,sans-serif;color:#302E2B">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EEE5;padding:24px 12px"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #E5DDD2">
    <tr><td style="background:#651F35;padding:22px 28px;color:#ffffff">
      <div style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#C8A77D;font-weight:bold">WeGaat wish list</div>
      <div style="font-size:22px;font-weight:bold;margin-top:6px">${esc(entry.companyName)} ${updated ? 'updated their request' : 'wants to join'}</div>
      <div style="font-size:14px;margin-top:4px;color:#EAD7DC">${esc(typeLabel(entry.businessType))} in ${esc(entry.city)}</div>
    </td></tr>
    <tr><td style="padding:22px 28px 6px">
      ${btn(`mailto:${entry.email}`, 'Email them', true)}${btn(`tel:${telDigits(entry.phone)}`, 'Call')}${waNumber ? btn(`https://wa.me/${waNumber}`, 'WhatsApp') : ''}${admin ? btn(admin, 'Open dashboard') : ''}
    </td></tr>
    <tr><td style="padding:6px 28px 24px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5">
        ${list.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #EDE6DB;color:#706B64;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #EDE6DB;vertical-align:top;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}
      </table>
    </td></tr>
    <tr><td style="padding:14px 28px;background:#FAF7F2;font-size:12px;color:#706B64">Sent by the WeGaat wish list. Reply to this email to answer ${esc(entry.contactName)} directly.</td></tr>
  </table></td></tr></table></body></html>`;
  const text = `${subject}\n\n${list.map(([k, v]) => `${k}: ${v}`).join('\n')}${admin ? `\n\nDashboard: ${admin}` : ''}`;
  return sendEmail({ to, subject, html, text, replyTo: entry.email });
}

export async function confirmToApplicant(entry) {
  if (process.env.SEND_CONFIRMATION !== 'true') return { ok: false, skipped: 'SEND_CONFIRMATION is off' };
  const first = entry.contactName.split(' ')[0];
  const subject = 'You are on the WeGaat wish list';
  const html = `<!doctype html><html><body style="margin:0;background:#F4EEE5;font-family:Manrope,Arial,Helvetica,sans-serif;color:#302E2B">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px;border:1px solid #E5DDD2">
    <tr><td style="background:#651F35;padding:22px 28px;color:#ffffff;font-size:22px;font-weight:bold">We<span style="color:#C8A77D">G</span>aat</td></tr>
    <tr><td style="padding:26px 28px;font-size:15px;line-height:1.6">
      <p style="margin:0 0 14px">Hello ${esc(first)},</p>
      <p style="margin:0 0 14px">Thank you for adding ${esc(entry.companyName)} to the WeGaat wish list. A member of our team will contact you to set up your storefront and answer your questions.</p>
      <p style="margin:0">The WeGaat team</p>
    </td></tr></table></td></tr></table></body></html>`;
  const text = `Hello ${first},\n\nThank you for adding ${entry.companyName} to the WeGaat wish list. A member of our team will contact you to set up your storefront and answer your questions.\n\nThe WeGaat team`;
  return sendEmail({ to: [entry.email], subject, html, text });
}

/** Tells the team about a message from the "Contact the WeGaat team" form. */
export async function notifyMessage(msg) {
  const to = (process.env.NOTIFY_EMAIL || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!to.length) return { ok: false, skipped: 'NOTIFY_EMAIL is not set' };
  const method = (CONTACT_METHODS.find(c => c.value === msg.contactMethod) || {}).label || msg.contactMethod;
  const admin = siteUrl() ? `${siteUrl()}/admin?tab=messages` : '';
  const list = [
    ['Topic', topicLabel(msg.topic)],
    ['From', msg.company ? `${msg.name}, ${msg.company}` : msg.name],
    ['They are', msg.senderRole],
    ['Email', msg.email],
    ['Phone', msg.phone],
    ['Reply by', method],
    ['Came from', msg.source === 'demo' ? 'The WeGaat demo' : 'The wish list website'],
  ].filter(([, v]) => v);
  const subject = `Message for the WeGaat team: ${topicLabel(msg.topic)} from ${msg.name}`;
  const wa = msg.phone ? waDigits(msg.phone) : '';
  const btn = (href, label, dark) => `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:6px;font-weight:bold;text-decoration:none;font-size:14px;${dark ? 'background:#651F35;color:#ffffff' : 'background:#ffffff;color:#651F35;border:1px solid #651F35'}">${esc(label)}</a>`;
  const html = `<!doctype html><html><body style="margin:0;background:#F4EEE5;font-family:Manrope,Arial,Helvetica,sans-serif;color:#302E2B">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EEE5;padding:24px 12px"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #E5DDD2">
    <tr><td style="background:#651F35;padding:22px 28px;color:#ffffff">
      <div style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#C8A77D;font-weight:bold">Contact the WeGaat team</div>
      <div style="font-size:22px;font-weight:bold;margin-top:6px">${esc(msg.name)} sent a message</div>
      <div style="font-size:14px;margin-top:4px;color:#EAD7DC">${esc(topicLabel(msg.topic))}</div>
    </td></tr>
    <tr><td style="padding:22px 28px 4px"><div style="background:#FAF7F2;border-left:3px solid #304C3E;padding:14px 16px;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(msg.message)}</div></td></tr>
    <tr><td style="padding:16px 28px 6px">
      ${btn(`mailto:${msg.email}?subject=${encodeURIComponent('Re: your message to WeGaat')}`, 'Reply by email', true)}${msg.phone ? btn(`tel:${telDigits(msg.phone)}`, 'Call') : ''}${wa ? btn(`https://wa.me/${wa}`, 'WhatsApp') : ''}${admin ? btn(admin, 'Open dashboard') : ''}
    </td></tr>
    <tr><td style="padding:6px 28px 24px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5">
        ${list.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #EDE6DB;color:#706B64;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #EDE6DB;vertical-align:top">${esc(v)}</td></tr>`).join('')}
      </table>
    </td></tr>
    <tr><td style="padding:14px 28px;background:#FAF7F2;font-size:12px;color:#706B64">Sent by the WeGaat wish list. Reply to this email to answer ${esc(msg.name)} directly.</td></tr>
  </table></td></tr></table></body></html>`;
  const text = `${subject}\n\n${msg.message}\n\n${list.map(([k, v]) => `${k}: ${v}`).join('\n')}${admin ? `\n\nDashboard: ${admin}` : ''}`;
  return sendEmail({ to, subject, html, text, replyTo: msg.email });
}
