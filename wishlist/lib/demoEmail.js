// The emails the dashboard sends: the demo link invite and the other templates,
// their default wording, the checks on what the dashboard sends, and the one function
// that builds an email. The dashboard preview and the server use the same renderer,
// so what you see in the preview is exactly what is sent.
//
// Settings are in two parts: "shared" (demo link, sender name, contact email), used by
// every template, and "templates", a list of emails you can edit, add and delete.

import { EMAIL_RE, cleanLine, cleanText } from './fields';

export const DEMO_LIMITS = {
  demoLink: 500, fromName: 80, contactEmail: 160, name: 60, subject: 150, preheader: 150, heading: 120,
  greeting: 120, message: 3000, highlightsTitle: 60, highlights: 1200, buttonLabel: 40, buttonUrl: 500, demoUrl: 500, imageUrl: 500, signOff: 300,
};
export const MAX_RECIPIENTS = 30;
export const MAX_TEMPLATES = 20;
export const DEMO_TEMPLATE_ID = 'demo';

// The demo's own hero photograph, cropped to the shape of an email banner.
export const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1567684014761-b65e2e59b9eb?w=1200&h=600&fit=crop&q=72&fm=jpg';

// Where the email's button goes.
export const BUTTON_LINKS = [
  { value: 'demo', label: 'Opens the demo link' },
  { value: 'contact', label: 'Writes to your contact email' },
  { value: 'custom', label: 'Opens another link' },
  { value: 'none', label: 'No button' },
];
const BUTTON_VALUES = BUTTON_LINKS.map(b => b.value);

export const SHARED_DEFAULTS = { demoLink: '', fromName: 'WeGaat', contactEmail: '' };
const SHARED_KEYS = Object.keys(SHARED_DEFAULTS);
export const isSharedKey = k => SHARED_KEYS.includes(k);

const SIGN_OFF = 'Warm regards,\nThe WeGaat team';

// The emails a new dashboard starts with. All can be edited; only the demo link email cannot be deleted.
export const STARTER_TEMPLATES = [
  {
    id: DEMO_TEMPLATE_ID,
    name: 'Demo link email',
    subject: 'Your preview of WeGaat is ready',
    preheader: 'See how buyers will find your developments, homes and builds.',
    heading: 'Own the dream. Find your peace.',
    greeting: 'Hello {name},',
    message: 'Thank you for your interest in WeGaat. We have prepared a working preview of the marketplace so you can see how buyers will discover {company} and your listings.\n\nTake a few minutes to explore it. When you are ready, reply to this email and we will set up your storefront with you.',
    highlightsTitle: 'What you will see',
    highlights: 'Condominiums, family homes and developments, each with its own page\nA vendor portal for listings, enquiries and viewings\nConstruction company profiles with their project portfolios',
    buttonLink: 'demo',
    buttonLabel: 'View the WeGaat demo',
    buttonUrl: '',
    imageUrl: DEFAULT_IMAGE,
    signOff: SIGN_OFF,
    showWishlistLink: true,
  },
  {
    id: 'thanks',
    name: 'Thanks for joining',
    subject: 'Thank you for joining the WeGaat wish list',
    preheader: 'You are on the list. Here is what happens next.',
    heading: 'Welcome to WeGaat',
    greeting: 'Hello {name},',
    message: 'Thank you for adding {company} to the WeGaat wish list. We are building a premium marketplace where buyers in Uganda find condominiums, family homes and developments from sellers they can trust.\n\nWe will be in touch soon to learn more about your listings and plan your storefront. If you have a question before then, reply to this email.',
    highlightsTitle: 'What happens next',
    highlights: 'We get to know your business and your listings\nWe show you the marketplace and how your storefront will look\nWe help you prepare your first listings before launch',
    buttonLink: 'none',
    buttonLabel: '',
    buttonUrl: '',
    imageUrl: DEFAULT_IMAGE,
    signOff: SIGN_OFF,
    showWishlistLink: false,
  },
  {
    id: 'storefront',
    name: 'Set up your storefront',
    subject: "Let's set up {company} on WeGaat",
    preheader: 'A short call is all it takes to get your listings ready.',
    heading: 'Your storefront, ready for buyers',
    greeting: 'Hello {name},',
    message: 'We would like to set up a storefront for {company} so buyers can discover your properties and projects from the first day WeGaat opens.\n\nReply with a time that suits you for a short call, and tell us roughly how many properties or projects you would like to show. We will take care of the rest with you.',
    highlightsTitle: 'What to have ready',
    highlights: 'Your logo and a short description of your business\nPhotos and key details for a few properties or projects\nThe phone number and email for buyer enquiries',
    buttonLink: 'contact',
    buttonLabel: 'Reply to book a call',
    buttonUrl: '',
    imageUrl: DEFAULT_IMAGE,
    signOff: SIGN_OFF,
    showWishlistLink: false,
  },
  {
    id: 'reply',
    name: 'Reply to a message',
    subject: 'Thank you for your message to WeGaat',
    preheader: 'We have read your message. Here is our answer.',
    heading: 'Thank you for reaching out',
    greeting: 'Hello {name},',
    message: 'Thank you for contacting the WeGaat team. We have read your message and we are happy to help.\n\n[Write your answer here]\n\nIf anything is still unclear, reply to this email and we will get back to you.',
    highlightsTitle: '',
    highlights: '',
    buttonLink: 'none',
    buttonLabel: '',
    buttonUrl: '',
    imageUrl: '',
    signOff: SIGN_OFF,
    showWishlistLink: true,
  },
];

// A new, empty email.
export const BLANK_TEMPLATE = {
  name: 'New email', subject: '', preheader: '', heading: '', greeting: 'Hello {name},', message: '',
  highlightsTitle: '', highlights: '', buttonLink: 'none', buttonLabel: '', buttonUrl: '', demoUrl: '', imageUrl: '', signOff: SIGN_OFF, showWishlistLink: false,
};

/** The demo link email with the shared settings, as one flat object (as the first version stored it). */
export const DEMO_DEFAULTS = { ...SHARED_DEFAULTS, ...STARTER_TEMPLATES[0] };

export const starterFor = id => STARTER_TEMPLATES.find(s => s.id === id) || null;
export const newTemplateId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
/** True when the email's button is the demo link, so sending it counts as "demo sent". */
export const usesDemoLink = t => Boolean(t) && t.buttonLink === 'demo';
/** The demo link an email uses: its own, when filled in, otherwise the shared one. */
export const demoLinkFor = t => (t && (t.demoUrl || t.demoLink)) || '';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** True for a full http(s) address with a host, and nothing that could run as script. */
export function isWebLink(v) {
  if (typeof v !== 'string' || !v || /\s/.test(v)) return false;
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && Boolean(u.hostname) && !u.username && !u.password;
  } catch {
    return false;
  }
}

const tooLong = (data, errors) => { for (const k of Object.keys(data)) if (typeof data[k] === 'string' && DEMO_LIMITS[k] && data[k].length > DEMO_LIMITS[k]) errors[k] = `Keep this under ${DEMO_LIMITS[k]} characters.`; };

/** Normalises the shared settings (demo link, sender name, contact email). Returns { data, errors }. */
export function validateShared(raw = {}) {
  const data = {
    demoLink: cleanLine(raw.demoLink),
    fromName: cleanLine(raw.fromName),
    contactEmail: cleanLine(raw.contactEmail).toLowerCase(),
  };
  const errors = {};
  tooLong(data, errors);
  if (data.demoLink && !isWebLink(data.demoLink)) errors.demoLink = 'Paste a full link that starts with https://';
  if (data.contactEmail && !EMAIL_RE.test(data.contactEmail)) errors.contactEmail = 'Enter a valid email address.';
  if (/[<>"]/.test(data.fromName)) errors.fromName = 'Leave out < > and " in the sender name.';
  return { data, errors };
}

// "[Write your answer here]" in a starter: the email must not go out with it still there.
const PLACEHOLDER = /\[write [^\]]*\]/i;

/** Normalises one template. Returns { data, errors }; error keys match the field names. */
export function validateOneTemplate(raw = {}) {
  const data = {
    id: typeof raw.id === 'string' && /^[a-z0-9_-]{1,40}$/i.test(raw.id) ? raw.id : '',
    name: cleanLine(raw.name),
    subject: cleanLine(raw.subject),
    preheader: cleanLine(raw.preheader),
    heading: cleanLine(raw.heading),
    greeting: cleanLine(raw.greeting),
    message: cleanText(raw.message),
    highlightsTitle: cleanLine(raw.highlightsTitle),
    highlights: cleanText(raw.highlights),
    buttonLink: BUTTON_VALUES.includes(raw.buttonLink) ? raw.buttonLink : 'none',
    buttonLabel: cleanLine(raw.buttonLabel),
    buttonUrl: cleanLine(raw.buttonUrl),
    demoUrl: cleanLine(raw.demoUrl),
    imageUrl: cleanLine(raw.imageUrl),
    signOff: cleanText(raw.signOff),
    showWishlistLink: raw.showWishlistLink === true,
  };
  const errors = {};
  tooLong(data, errors);
  if (!data.id) errors.name = 'This email could not be read. Make a new one.';
  else if (!data.name) errors.name = 'Give this email a name.';
  if (!data.subject) errors.subject = 'Enter a subject.';
  if (!data.message) errors.message = 'Write the message.';
  else if (PLACEHOLDER.test(data.message)) errors.message = 'Replace the text in square brackets with your own words.';
  if (PLACEHOLDER.test(data.subject)) errors.subject = 'Replace the text in square brackets.';
  if (data.buttonLink !== 'none' && !data.buttonLabel) errors.buttonLabel = 'Enter the button text.';
  if (data.buttonLink === 'custom' && !isWebLink(data.buttonUrl)) errors.buttonUrl = 'Paste a full link that starts with https://';
  if (data.demoUrl && !isWebLink(data.demoUrl)) errors.demoUrl = 'Paste a full link that starts with https://, or leave it empty.';
  if (data.imageUrl && !(isWebLink(data.imageUrl) && data.imageUrl.startsWith('https://'))) errors.imageUrl = 'Use an image link that starts with https://, or leave it empty.';
  return { data, errors };
}

/**
 * Checks one email as it is about to be sent: the template plus the shared settings it needs.
 * requireContact: when Resend sends, replies need somewhere real to go, so a contact email is required.
 * Returns { shared, template, errors }.
 */
export function validateEmail(rawShared = {}, rawTemplate = {}, { requireContact = true } = {}) {
  const s = validateShared(rawShared);
  const t = validateOneTemplate(rawTemplate);
  const errors = { ...s.errors, ...t.errors };
  if (t.data.buttonLink === 'demo' && !s.data.demoLink && !t.data.demoUrl && !errors.demoLink && !errors.demoUrl) errors.demoLink = 'Paste the demo link. This email\'s button opens it.';
  if (!s.data.contactEmail && !errors.contactEmail) {
    if (requireContact) errors.contactEmail = 'Enter the email address people should contact.';
    else if (t.data.buttonLink === 'contact') errors.contactEmail = 'Enter the contact email. This email\'s button writes to it.';
  }
  return { shared: s.data, template: t.data, errors };
}

/** Checks everything the dashboard saves: the shared settings and every template. */
export function validateEmailSettings(raw = {}) {
  const s = validateShared(raw.shared || {});
  if (Object.keys(s.errors).length) return { errors: s.errors, templateId: null };
  const list = Array.isArray(raw.templates) ? raw.templates : [];
  if (list.length > MAX_TEMPLATES) return { errors: { name: `Keep at most ${MAX_TEMPLATES} emails.` }, templateId: null };
  const templates = [], ids = new Set();
  for (const raw1 of list) {
    const t = validateOneTemplate(raw1 || {});
    // Saving keeps work in progress, so only the problems that would make the email unreadable stop it.
    const { message, subject, buttonLabel, buttonUrl, ...hard } = t.errors;
    if (message && !PLACEHOLDER.test(t.data.message) && t.data.message) hard.message = message;
    if (buttonUrl && t.data.buttonUrl) hard.buttonUrl = buttonUrl; // filled in but not a link
    if (Object.keys(hard).length) return { errors: hard, templateId: t.data.id || null };
    if (ids.has(t.data.id)) continue;
    ids.add(t.data.id);
    templates.push(t.data);
  }
  // The demo link email is always there.
  if (!ids.has(DEMO_TEMPLATE_ID)) templates.unshift({ ...STARTER_TEMPLATES[0] });
  return { errors: {}, data: { shared: s.data, templates } };
}

/**
 * The settings the dashboard opens with.
 * saved: the stored { shared, templates }; legacy: the single template the first version stored;
 * defaults: shared values from the server settings (demo link, sender name, contact email).
 */
export function buildEmailSettings({ saved, legacy, defaults = {} } = {}) {
  if (saved && Array.isArray(saved.templates)) {
    const templates = saved.templates.map(t => ({ ...BLANK_TEMPLATE, ...(starterFor(t.id) || {}), ...t }));
    if (!templates.some(t => t.id === DEMO_TEMPLATE_ID)) templates.unshift({ ...STARTER_TEMPLATES[0] });
    return { shared: { ...SHARED_DEFAULTS, ...defaults, ...(saved.shared || {}) }, templates };
  }
  const shared = { ...SHARED_DEFAULTS, ...defaults };
  const templates = STARTER_TEMPLATES.map(t => ({ ...t }));
  if (legacy) {
    // The first version kept one template with the link and sender in it, sometimes with a From or reply-to address.
    const { demoLink, fromName, contactEmail, fromEmail, replyTo, ...rest } = legacy;
    const older = replyTo || (fromEmail && !String(fromEmail).endsWith('@resend.dev') ? fromEmail : '');
    if (demoLink) shared.demoLink = demoLink;
    if (fromName) shared.fromName = fromName;
    if (contactEmail || older) shared.contactEmail = contactEmail || older;
    templates[0] = { ...templates[0], ...rest, id: DEMO_TEMPLATE_ID, name: STARTER_TEMPLATES[0].name, buttonLink: 'demo' };
  }
  return { shared, templates };
}

/**
 * Reads a pasted list of addresses: one per line or separated by commas or semicolons.
 * "Jane Doe <jane@company.com>" keeps the name. Returns { list, invalid }.
 */
export function parseRecipients(text) {
  const list = [], invalid = [], seen = new Set();
  for (const part of String(text || '').split(/[\n,;]+/)) {
    const s = part.trim();
    if (!s) continue;
    const m = s.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
    const email = (m ? m[2] : s).trim().toLowerCase();
    const name = m ? m[1].trim() : '';
    if (!EMAIL_RE.test(email) || email.length > 160) { invalid.push(s); continue; }
    if (seen.has(email)) continue;
    seen.add(email);
    list.push({ email, name });
  }
  return { list, invalid };
}

const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';

// {name} becomes the first name ("there" when unknown), {company} the company name.
function fill(str, r) {
  return String(str || '')
    .replace(/\{name\}/gi, firstName(r.name) || 'there')
    .replace(/\{company\}/gi, String(r.company || '').trim() || 'your business');
}

/**
 * Builds the email for one person.
 * template: the shared settings and one template as one object ({ ...shared, ...template });
 * recipient: { name, company, email }; opts.siteUrl: wish list address.
 * Returns { subject, html, text }.
 */
export function renderDemoEmail(template, recipient = {}, { siteUrl = '' } = {}) {
  const t = { ...DEMO_DEFAULTS, ...template };
  const r = recipient || {};
  const contact = t.contactEmail || '';
  // Where the button goes: the demo, your contact email, another link, or nowhere (no button).
  const mode = BUTTON_VALUES.includes(t.buttonLink) ? t.buttonLink : 'demo';
  const link = mode === 'none' ? '' : mode === 'contact' ? (contact ? `mailto:${contact}` : '#') : mode === 'custom' ? (t.buttonUrl || '#') : (demoLinkFor(t) || '#');
  const webLink = link.startsWith('mailto:') ? '' : link;
  const site = String(siteUrl || '').replace(/\/$/, '');
  const joinLink = t.showWishlistLink && site ? `${site}/join` : '';
  const subject = fill(t.subject, r);
  const heading = fill(t.heading, r);
  const greeting = fill(t.greeting, r);
  const paragraphs = fill(t.message, r).split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const highlights = fill(t.highlights, r).split('\n').map(s => s.trim()).filter(Boolean);
  const signOff = fill(t.signOff, r);
  const sender = t.fromName || 'WeGaat';
  const boxTitle = fill(t.highlightsTitle, r);

  const serif = 'Arial,Helvetica,sans-serif';
  const sans = 'Arial,Helvetica,sans-serif';
  const p = txt => `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#302E2B">${esc(txt).replace(/\n/g, '<br>')}</p>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#F4EEE5;font-family:${sans};color:#302E2B">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F4EEE5">${esc(fill(t.preheader, r))}&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EEE5;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E5DDD2;border-radius:16px;overflow:hidden">
  <tr><td style="background:#651F35;padding:20px 32px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-family:${serif};font-size:26px;color:#FFFFFF;line-height:1">We<span style="color:#D6C6AE">G</span>aat</td>
      <td align="right" style="font-family:${sans};font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#D6C6AE;font-weight:bold">Property marketplace</td>
    </tr></table>
  </td></tr>
  ${t.imageUrl ? `<tr><td style="padding:0;line-height:0">${webLink ? `<a href="${esc(webLink)}">` : ''}<img src="${esc(t.imageUrl)}" width="600" alt="${mode === 'demo' ? 'A preview of the WeGaat marketplace' : 'WeGaat'}" style="display:block;width:100%;max-width:600px;height:auto;border:0">${webLink ? '</a>' : ''}</td></tr>` : ''}
  <tr><td style="padding:34px 32px 8px">
    ${heading ? `<h1 style="margin:0 0 20px;font-family:${serif};font-weight:normal;font-size:30px;line-height:1.2;color:#302E2B">${esc(heading)}</h1>` : ''}
    ${greeting ? p(greeting) : ''}
    ${paragraphs.map(p).join('')}
  </td></tr>
  ${highlights.length ? `<tr><td style="padding:0 32px 8px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F2;border:1px solid #E5DDD2;border-radius:12px">
      ${boxTitle ? `<tr><td style="padding:18px 20px 6px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:bold;color:#651F35">${esc(boxTitle)}</td></tr>` : '<tr><td style="height:12px;line-height:12px;font-size:0">&nbsp;</td></tr>'}
      ${highlights.map(h => `<tr><td style="padding:4px 20px 10px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="top" style="padding:8px 12px 0 0"><div style="width:7px;height:7px;border-radius:50%;background:#7B2D3B"></div></td><td style="font-size:15px;line-height:1.55;color:#302E2B">${esc(h)}</td></tr></table></td></tr>`).join('')}
      <tr><td style="height:8px;line-height:8px;font-size:0">&nbsp;</td></tr>
    </table>
  </td></tr>` : ''}
  ${link ? `<tr><td align="left" style="padding:22px 32px 6px">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#651F35">
      <a href="${esc(link)}" style="display:inline-block;padding:15px 28px;font-family:${sans};font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:10px">${esc(fill(t.buttonLabel, r))}</a>
    </td></tr></table>
  </td></tr>` : ''}
  ${webLink ? `<tr><td style="padding:8px 32px 0;font-size:13px;line-height:1.6;color:#706B64">If the button does not open, copy this link into your browser:<br><a href="${esc(webLink)}" style="color:#7B2D3B;word-break:break-all">${esc(webLink)}</a></td></tr>` : ''}
  ${joinLink ? `<tr><td style="padding:18px 32px 0;font-size:15px;line-height:1.6;color:#302E2B">Ready to list with us? <a href="${esc(joinLink)}" style="color:#651F35;font-weight:bold">Join the wish list</a></td></tr>` : ''}
  ${contact ? `<tr><td style="padding:18px 32px 0;font-size:15px;line-height:1.6;color:#302E2B">Questions? Write to us at <a href="mailto:${esc(contact)}" style="color:#7B2D3B;font-weight:bold">${esc(contact)}</a></td></tr>` : ''}
  <tr><td style="padding:26px 32px 32px">${signOff ? p(signOff).replace('margin:0 0 16px', 'margin:0') : ''}</td></tr>
  <tr><td style="padding:16px 32px;background:#FAF7F2;border-top:1px solid #E5DDD2;font-size:12px;line-height:1.6;color:#706B64">Sent by ${esc(sender)}. ${contact ? `Reply to this email or write to ${esc(contact)} if you have any questions.` : 'Reply to this email if you have any questions.'}</td></tr>
</table>
</td></tr></table>
</body></html>`;

  const text = [
    heading, '', greeting, '', ...paragraphs.flatMap(x => [x, '']),
    ...(highlights.length ? [...(boxTitle ? [`${boxTitle}:`] : []), ...highlights.map(h => `- ${h}`), ''] : []),
    ...(webLink ? [`${fill(t.buttonLabel, r)}: ${webLink}`, ''] : mode === 'contact' && contact ? [`${fill(t.buttonLabel, r)}: write to ${contact}`, ''] : []),
    ...(joinLink ? [`Join the wish list: ${joinLink}`, ''] : []),
    ...(contact ? [`Questions? Write to us at ${contact}`, ''] : []),
    signOff, '', `Sent by ${sender}. ${contact ? `Reply to this email or write to ${contact} if you have any questions.` : 'Reply to this email if you have any questions.'}`,
  ].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n').trim();

  return { subject, html, text };
}

/*
  Sending from your own email app (mailto), for when no mailbox is connected.
  A mailto link can only fill in plain text, so the designed version is offered separately
  as "Copy designed email" to paste into the message.
*/

// Some email apps (Outlook on Windows in particular) cut links longer than about 2,000 characters.
export const MAILTO_SAFE_LENGTH = 1900;

const addr = list => (Array.isArray(list) ? list : [list]).filter(Boolean).map(a => String(a).replace(/%/g, '%25').replace(/\+/g, '%2B')).join(',');
const crlf = s => String(s || '').replace(/\r?\n/g, '\r\n');

/** mailto: link that opens the computer's email app with the message filled in. */
export function mailtoLink({ to = [], bcc = [], subject = '', body = '' }) {
  const q = [];
  if (subject) q.push('subject=' + encodeURIComponent(subject));
  if (body) q.push('body=' + encodeURIComponent(crlf(body)));
  if (addr(bcc)) q.push('bcc=' + addr(bcc));
  return `mailto:${addr(to)}${q.length ? '?' + q.join('&') : ''}`;
}

/** Link that opens a new message in Gmail in the browser, for when no email app is set up. */
export function gmailLink({ to = [], bcc = [], subject = '', body = '' }) {
  const q = new URLSearchParams({ view: 'cm', fs: '1' });
  if (addr(to)) q.set('to', (Array.isArray(to) ? to : [to]).join(','));
  if ((Array.isArray(bcc) ? bcc : [bcc]).filter(Boolean).length) q.set('bcc', bcc.join(','));
  if (subject) q.set('su', subject);
  if (body) q.set('body', body);
  return `https://mail.google.com/mail/?${q.toString()}`;
}
