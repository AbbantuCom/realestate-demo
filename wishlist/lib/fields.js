// Shared by the form (client) and the API (server), so both validate the same way.

export const BUSINESS_TYPES = [
  {
    value: 'developer',
    label: 'Property developer',
    short: 'Developer',
    icon: 'bi-buildings',
    blurb: 'Condominiums, estates and off-plan projects.',
  },
  {
    value: 'vendor',
    label: 'Vendor or agency',
    short: 'Vendor',
    icon: 'bi-house-door',
    blurb: 'Homes, apartments and land you sell or let.',
  },
  {
    value: 'construction',
    label: 'Construction company',
    short: 'Construction',
    icon: 'bi-cone-striped',
    blurb: 'Builds, renovations, design and build services.',
  },
];

export const SHOWCASE = {
  developer: ['Condominiums', 'Apartments', 'Gated estates', 'Townhouses', 'Commercial space', 'Mixed use', 'Off-plan projects'],
  vendor: ['Homes for sale', 'Apartments for sale', 'Rentals', 'Land and plots', 'Commercial property', 'Short stays'],
  construction: ['Residential builds', 'Commercial builds', 'Renovations', 'Design and build', 'Interior fit-out', 'Civil works', 'Project management'],
};

export const PORTFOLIO = {
  developer: { label: 'Projects you would list', options: ['1 project', '2 to 3 projects', '4 to 10 projects', 'More than 10 projects'] },
  vendor: { label: 'Properties you would list', options: ['1 to 5', '6 to 20', '21 to 50', 'More than 50'] },
  construction: { label: 'Projects you would showcase', options: ['1 to 3', '4 to 10', '11 to 25', 'More than 25'] },
};

export const TEAM_SIZES = ['Just me', '2 to 5 people', '6 to 10 people', 'More than 10 people'];
export const TIMELINES = ['As soon as possible', 'Within a month', 'Within three months', 'Just exploring for now'];
export const CONTACT_METHODS = [
  { value: 'whatsapp', label: 'WhatsApp', icon: 'bi-whatsapp' },
  { value: 'phone', label: 'Phone call', icon: 'bi-telephone' },
  { value: 'email', label: 'Email', icon: 'bi-envelope' },
];
export const CONTACT_TIMES = ['Any time', 'Morning (8am to 12pm)', 'Afternoon (12pm to 5pm)', 'Evening (5pm to 8pm)'];
export const HEARD_FROM = ['The WeGaat demo', 'A friend or colleague', 'Social media', 'WhatsApp group', 'Search engine', 'Event or exhibition', 'Other'];
export const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'onboarding', label: 'Setting up' },
  { value: 'live', label: 'Live' },
  { value: 'not_fit', label: 'Not a fit' },
];

export const typeLabel = v => (BUSINESS_TYPES.find(t => t.value === v) || {}).label || v;
export const statusLabel = v => (STATUSES.find(s => s.value === v) || {}).label || v;

/* ---------- Input rules ----------
   Every field is checked twice with these same rules: in the browser as the visitor types,
   and again on the server, which never trusts what the browser sends. Only plain strings and
   values from the fixed lists below are accepted, so nothing can reach MongoDB as a query
   operator, and markup or scripts are refused. */

export const LIMITS = { companyName: 120, contactName: 100, role: 80, email: 160, phone: 40, city: 80, country: 60, website: 200, message: 1500, notes: 4000 };

// Control characters, zero-width characters and text-direction overrides (used to disguise text).
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;
// Real markup and code only, so ordinary writing like "budget < UGX 300m" or "online = yes" is fine:
// complete HTML tags, risky tag openers, HTML comments, script links, inline event handlers,
// template syntax and MongoDB operators.
const MARKUP = new RegExp([
  '<\\/?[a-z][a-z0-9-]*(?:\\s[^<>]*)?\\/?>',
  '<\\/?(?:script|img|svg|iframe|object|embed|style|link|meta|base|body|form|input|button|textarea|select|template|math|video|audio|source|frame|frameset|details|marquee|a)\\b',
  '<!--', '<!\\[', '<\\?',
  'javascript\\s*:', 'vbscript\\s*:', 'data\\s*:\\s*text\\/html',
  '\\bon(?:load|error|click|dblclick|mouse[a-z]+|key[a-z]+|focus[a-z]*|blur|change|input|submit|reset|select|scroll|wheel|drag[a-z]*|drop|copy|cut|paste|toggle|animation[a-z]+|transition[a-z]+|pointer[a-z]+|touch[a-z]+|begin|play[a-z]*|pause|resize|unload|beforeunload|message|hashchange|popstate|storage|contextmenu|auxclick|abort|canplay[a-z]*|loadstart|progress)\\s*=',
  '\\{\\{', '\\$\\{',
  '\\$(?:where|ne|gt|gte|lt|lte|regex|expr|function)\\b',
].join('|'), 'i');
// Symbols that ordinary names, companies and places never need.
const CODE_SYMBOLS = /[<>{}[\]\\`^|]/;
const HAS_LETTER = /\p{L}/u;

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .,'’()-]*$/u;
const PHONE_RE = /^\+?[0-9 ().-]+$/;
export const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const WEB_RE = /^(https?:\/\/)?([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}(:\d{2,5})?(\/[A-Za-z0-9\-._~%!$&()*+,;=:@\/?#]*)?$/;
const HANDLE_RE = /^@[A-Za-z0-9._]{2,60}$/;
// Up to two numbers, e.g. "+256 772 123 456 / 0701 987 654".
const PHONE_SPLIT = /\s*(?:\/|,|;|\bor\b|&)\s*/i;

/** The first phone number in a field that may hold two, for call and WhatsApp links. */
// "+256 (0) 414 ...": the (0) is only dialled inside the country, so it is dropped.
export const primaryPhone = v => String(v || '').split(PHONE_SPLIT)[0].replace(/\(\s*0\s*\)/g, '').trim();
/** Digits for call links (first number only). */
export const telDigits = v => primaryPhone(v).replace(/[^\d+]/g, '');
/** International digits for WhatsApp links. Local Ugandan numbers (07xx...) get the 256 code. */
export const waDigits = v => {
  const d = primaryPhone(v).replace(/\D/g, '');
  return d.length === 10 && d.startsWith('0') ? '256' + d.slice(1) : d;
};

/** Turns any value into a safe single-line string: strings only, invisible characters removed. */
export function cleanLine(v) {
  if (typeof v !== 'string') return '';
  return v.normalize('NFKC').replace(INVISIBLE, '').replace(/\s+/g, ' ').trim();
}

/** Same as cleanLine but keeps line breaks (for messages and notes). */
export function cleanText(v) {
  if (typeof v !== 'string') return '';
  return v.normalize('NFKC').replace(/\r\n?/g, '\n').replace(INVISIBLE, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

export const hasMarkup = v => MARKUP.test(v);
const oneOf = (v, list) => (typeof v === 'string' && list.includes(v) ? v : '');

/**
 * Normalises raw form input and returns { data, errors }.
 * errors maps field name to a message; empty when valid.
 */
export function validateEntry(raw = {}) {
  const errors = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
  const type = oneOf(raw.businessType, BUSINESS_TYPES.map(t => t.value));
  const data = {
    businessType: type,
    companyName: cleanLine(raw.companyName),
    contactName: cleanLine(raw.contactName),
    role: cleanLine(raw.role),
    email: cleanLine(raw.email).toLowerCase(),
    phone: cleanLine(raw.phone),
    whatsappSame: raw.whatsappSame !== false && raw.whatsappSame !== 'false',
    whatsapp: cleanLine(raw.whatsapp),
    city: cleanLine(raw.city),
    country: cleanLine(raw.country) || 'Uganda',
    website: cleanLine(raw.website),
    showcase: Array.isArray(raw.showcase) && type ? [...new Set(raw.showcase.filter(s => typeof s === 'string' && SHOWCASE[type].includes(s)))] : [],
    portfolio: type ? oneOf(raw.portfolio, PORTFOLIO[type].options) : '',
    teamSize: oneOf(raw.teamSize, TEAM_SIZES),
    timeline: oneOf(raw.timeline, TIMELINES),
    contactMethod: oneOf(raw.contactMethod, CONTACT_METHODS.map(c => c.value)),
    contactTime: oneOf(raw.contactTime, CONTACT_TIMES) || 'Any time',
    heardFrom: oneOf(raw.heardFrom, HEARD_FROM),
    message: cleanText(raw.message),
    consent: raw.consent === true || raw.consent === 'true' || raw.consent === 'on',
  };
  if (data.whatsappSame) data.whatsapp = '';

  const tooLong = k => data[k].length > LIMITS[k];
  const PLAIN = 'Please use plain text. Symbols such as < > { } [ ] are not allowed.';
  // Free text such as company, role and city: anything a person would normally type.
  const plainRule = (k, { required, empty }) => {
    const v = data[k];
    if (!v) { if (required) errors[k] = empty; return; }
    if (tooLong(k)) errors[k] = `Please keep this under ${LIMITS[k]} characters.`;
    else if (hasMarkup(v) || CODE_SYMBOLS.test(v)) errors[k] = PLAIN;
    else if (/^[=+\-@]/.test(v)) errors[k] = 'Please start with a letter or number.';
    else if (!HAS_LETTER.test(v) || v.length < 2) errors[k] = empty;
  };
  const phoneRule = (k, msg) => {
    const v = data[k];
    const parts = v.split(PHONE_SPLIT).filter(Boolean);
    const good = parts.length >= 1 && parts.length <= 2 && parts.every(n => { const d = n.replace(/\D/g, ''); return PHONE_RE.test(n) && d.length >= 9 && d.length <= 15; });
    if (!v || tooLong(k) || !good) errors[k] = msg;
  };

  if (!type) errors.businessType = 'Choose what kind of business you are.';
  plainRule('companyName', { required: true, empty: 'Enter your company or trading name.' });
  if (!data.contactName) errors.contactName = 'Enter the name of the person we should speak to.';
  else if (tooLong('contactName')) errors.contactName = `Please keep this under ${LIMITS.contactName} characters.`;
  else if (hasMarkup(data.contactName) || !NAME_RE.test(data.contactName)) errors.contactName = 'Use letters, spaces and . , \' - ( ) only.';
  else if (data.contactName.length < 2) errors.contactName = 'Enter the name of the person we should speak to.';
  plainRule('role', { required: false, empty: 'Enter your role, or leave it empty.' });
  if (!data.email) errors.email = 'Enter your email address.';
  else if (tooLong('email') || !EMAIL_RE.test(data.email)) errors.email = 'Enter a valid email address, for example name@company.com.';
  phoneRule('phone', 'Enter a phone number with country code, for example +256 700 123 456. You can add a second number after a slash.');
  if (!data.whatsappSame) phoneRule('whatsapp', 'Enter your WhatsApp number, or tick the box if it is the same as your phone.');
  plainRule('city', { required: true, empty: 'Enter the city or area you work in.' });
  plainRule('country', { required: true, empty: 'Enter your country.' });
  // Website or social: a link, a handle, or a short description such as "Instagram: @ourcompany".
  if (data.website) {
    if (tooLong('website')) errors.website = `Please keep this under ${LIMITS.website} characters.`;
    else if (hasMarkup(data.website)) errors.website = 'Enter a website such as yourcompany.com or a social handle such as @yourcompany.';
    else if (!(WEB_RE.test(data.website) || HANDLE_RE.test(data.website) || (!CODE_SYMBOLS.test(data.website) && HAS_LETTER.test(data.website)))) errors.website = 'Enter a website such as yourcompany.com or a social handle such as @yourcompany.';
  }
  if (type && !data.showcase.length) errors.showcase = 'Pick at least one thing you would showcase.';
  if (type && !data.portfolio) errors.portfolio = 'Choose roughly how many.';
  if (!data.teamSize) errors.teamSize = 'Choose your team size.';
  if (!data.timeline) errors.timeline = 'Choose when you would like to start.';
  if (!data.contactMethod) errors.contactMethod = 'Choose how we should reach you.';
  if (data.message.length > LIMITS.message) errors.message = `Please keep your message under ${LIMITS.message} characters.`;
  else if (hasMarkup(data.message)) errors.message = 'Please write your message as plain text, without HTML, code or links that start with javascript.';
  if (!data.consent) errors.consent = 'Please agree so we can contact you about WeGaat.';
  return { data, errors };
}

/** Admin notes: plain text only. Returns { value, error }. */
export function validateNotes(v) {
  if (typeof v !== 'string') return { value: '', error: 'Notes must be text.' };
  const value = cleanText(v);
  if (value.length > LIMITS.notes) return { value, error: `Please keep notes under ${LIMITS.notes} characters.` };
  if (hasMarkup(value)) return { value, error: 'Write notes as plain text, without HTML or code.' };
  return { value, error: '' };
}

/* ---------- Contact the WeGaat team ---------- */

export const CONTACT_TOPICS = [
  { value: 'joining', label: 'Joining WeGaat', icon: 'bi-door-open' },
  { value: 'pricing', label: 'Pricing and plans', icon: 'bi-tag' },
  { value: 'walkthrough', label: 'A guided walkthrough', icon: 'bi-easel' },
  { value: 'partnership', label: 'Partnership or investment', icon: 'bi-briefcase' },
  { value: 'support', label: 'Help with the demo', icon: 'bi-life-preserver' },
  { value: 'other', label: 'Something else', icon: 'bi-chat-dots' },
];
export const SENDER_ROLES = ['Property developer', 'Vendor or agency', 'Construction company', 'Buyer or renter', 'Investor', 'Media or press', 'Other'];
export const MESSAGE_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'replied', label: 'Replied' },
  { value: 'closed', label: 'Closed' },
];
export const CONTACT_LIMITS = { name: 100, company: 120, email: 160, phone: 40, message: 3000 };
export const MESSAGE_MIN = 10;

export const topicLabel = v => (CONTACT_TOPICS.find(t => t.value === v) || {}).label || v;
export const messageStatusLabel = v => (MESSAGE_STATUSES.find(s => s.value === v) || {}).label || v;

/** Same rules as the wish list form, for one contact message. Returns { data, errors }. */
export function validateContact(raw = {}) {
  const errors = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
  const L = CONTACT_LIMITS;
  const data = {
    topic: oneOf(raw.topic, CONTACT_TOPICS.map(t => t.value)),
    senderRole: oneOf(raw.senderRole, SENDER_ROLES),
    name: cleanLine(raw.name),
    company: cleanLine(raw.company),
    email: cleanLine(raw.email).toLowerCase(),
    phone: cleanLine(raw.phone),
    contactMethod: oneOf(raw.contactMethod, CONTACT_METHODS.map(c => c.value)),
    message: cleanText(raw.message),
    consent: raw.consent === true || raw.consent === 'true' || raw.consent === 'on',
  };

  if (!data.topic) errors.topic = 'Choose what your message is about.';
  if (!data.name) errors.name = 'Enter your name.';
  else if (data.name.length > L.name) errors.name = `Please keep this under ${L.name} characters.`;
  else if (hasMarkup(data.name) || !NAME_RE.test(data.name)) errors.name = 'Use letters, spaces and . , \' - ( ) only.';
  else if (data.name.length < 2) errors.name = 'Enter your name.';

  if (data.company) {
    if (data.company.length > L.company) errors.company = `Please keep this under ${L.company} characters.`;
    else if (hasMarkup(data.company) || CODE_SYMBOLS.test(data.company)) errors.company = 'Please use plain text. Symbols such as < > { } [ ] are not allowed.';
    else if (/^[=+\-@]/.test(data.company)) errors.company = 'Please start with a letter or number.';
    else if (!HAS_LETTER.test(data.company) || data.company.length < 2) errors.company = 'Enter your company name, or leave it empty.';
  }

  if (!data.email) errors.email = 'Enter your email address.';
  else if (data.email.length > L.email || !EMAIL_RE.test(data.email)) errors.email = 'Enter a valid email address, for example name@company.com.';

  if (!data.contactMethod) errors.contactMethod = 'Choose how we should reply.';
  const needsPhone = data.contactMethod === 'phone' || data.contactMethod === 'whatsapp';
  if (data.phone || needsPhone) {
    const parts = data.phone.split(PHONE_SPLIT).filter(Boolean);
    const good = parts.length >= 1 && parts.length <= 2 && parts.every(n => { const d = n.replace(/\D/g, ''); return PHONE_RE.test(n) && d.length >= 9 && d.length <= 15; });
    if (!data.phone) errors.phone = `Enter your phone number so we can reply by ${data.contactMethod === 'whatsapp' ? 'WhatsApp' : 'phone'}.`;
    else if (data.phone.length > L.phone || !good) errors.phone = 'Enter a phone number with country code, for example +256 700 123 456.';
  }

  if (!data.message) errors.message = 'Write your message.';
  else if (data.message.length > L.message) errors.message = `Please keep your message under ${L.message} characters.`;
  else if (hasMarkup(data.message)) errors.message = 'Please write your message as plain text, without HTML, code or links that start with javascript.';
  else if (data.message.length < MESSAGE_MIN || !HAS_LETTER.test(data.message)) errors.message = 'Tell us a little more, so we can give you a useful answer.';

  if (!data.consent) errors.consent = 'Please agree so we can reply to you.';
  return { data, errors };
}
