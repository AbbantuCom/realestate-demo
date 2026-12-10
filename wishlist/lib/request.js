import 'server-only';
import { NextResponse } from 'next/server';

/*
  Shared checks for every API route that accepts data:
  - the request must come from this site (blocks other websites posting on a visitor's behalf);
  - the body must be JSON, a plain object, and small;
  - anything else is refused before it reaches the database.
*/

const reject = (status, message) => ({ ok: false, response: NextResponse.json({ ok: false, message }, { status }) });

export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  if (site && !['same-origin', 'none'].includes(site)) return false;
  if (!origin) return true; // not a browser request; cookies and CORS still apply
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads a JSON object body. Returns { ok: true, data } or { ok: false, response }. */
export async function readJson(req, { maxBytes = 16 * 1024 } = {}) {
  if (!sameOrigin(req)) return reject(403, 'This request is not allowed.');
  const type = req.headers.get('content-type') || '';
  if (!type.toLowerCase().startsWith('application/json')) return reject(415, 'Send the form as JSON.');
  const declared = Number(req.headers.get('content-length') || 0);
  if (declared > maxBytes) return reject(413, 'That is too much data for this form.');
  let text;
  try {
    text = await req.text();
  } catch {
    return reject(400, 'The form could not be read. Please try again.');
  }
  if (Buffer.byteLength(text) > maxBytes) return reject(413, 'That is too much data for this form.');
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return reject(400, 'The form could not be read. Please try again.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reject(400, 'The form could not be read. Please try again.');
  return { ok: true, data };
}

export const clientIp = req => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';

/** A strict MongoDB id check: exactly 24 hexadecimal characters. */
export const isObjectIdString = id => typeof id === 'string' && /^[0-9a-f]{24}$/i.test(id);
