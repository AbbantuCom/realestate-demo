import 'server-only';
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { getSettings } from './mongodb';

/*
  How dashboard passwords work
  - ADMIN_PASSWORD (environment variable) is the setup password. Use it to sign in the
    first time, then set your own password from the dashboard.
  - Your own password is stored in MongoDB as a salted scrypt hash, never as plain text.
    Once it is set, the setup password stops working.
  - Forgot your password? Change ADMIN_PASSWORD to a new value (Vercel settings or
    .env.local) and redeploy or restart. The new value works as a setup password again.
  - Changing either password signs out every other device.
*/

export const ADMIN_COOKIE = 'wegaat_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const MIN_PASSWORD = 10;

const envPassword = () => process.env.ADMIN_PASSWORD || '';
const secret = () => process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
const hmac = value => createHmac('sha256', secret()).update(value).digest('base64url');

function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

const hashPassword = (password, salt) =>
  new Promise((resolve, reject) => scrypt(String(password), salt, 64, (err, key) => (err ? reject(err) : resolve(key.toString('hex')))));

// Signing needs a secret, so the dashboard only works once one of these is set.
export const adminConfigured = () => Boolean(secret());

async function storedPassword() {
  const settings = await getSettings();
  return settings.findOne({ _id: 'admin' });
}

// The setup password works when no own password is set yet, or when ADMIN_PASSWORD
// has been changed since the own password was set (the recovery path).
const envCheckCache = new Map();
async function setupPasswordActive(doc) {
  const env = envPassword();
  if (!env) return false;
  if (!doc) return true;
  if (!doc.envSalt || !doc.envHash) return true;
  const key = `${doc.envSalt}:${hmac(env)}`;
  if (!envCheckCache.has(key)) {
    if (envCheckCache.size > 50) envCheckCache.clear();
    envCheckCache.set(key, (await hashPassword(env, doc.envSalt)) !== doc.envHash);
  }
  return envCheckCache.get(key);
}

// A short tag that changes whenever the password in use changes, so old sessions stop working.
const storedTag = doc => 'p' + hmac('stored:' + doc.hash).slice(0, 16);
const setupTag = () => 'e' + hmac('setup:' + envPassword()).slice(0, 16);

async function acceptedTags() {
  const doc = await storedPassword();
  return { doc, stored: doc ? storedTag(doc) : null, setup: (await setupPasswordActive(doc)) ? setupTag() : null };
}

/** Checks a password. Returns the session tag on success, or null. */
export async function verifyPassword(input) {
  if (!adminConfigured() || typeof input !== 'string' || !input) return null;
  const { doc, setup } = await acceptedTags();
  if (doc && safeEqual(await hashPassword(input, doc.salt), doc.hash)) return storedTag(doc);
  if (setup && safeEqual(input, envPassword())) return setup;
  return null;
}

/** Saves a new own password and returns the session tag for it. */
export async function setOwnPassword(next) {
  const salt = randomBytes(16).toString('hex');
  const doc = { salt, hash: await hashPassword(next, salt), updatedAt: new Date() };
  if (envPassword()) {
    doc.envSalt = randomBytes(16).toString('hex');
    doc.envHash = await hashPassword(envPassword(), doc.envSalt);
  } else {
    doc.envSalt = null;
    doc.envHash = null;
  }
  const settings = await getSettings();
  await settings.updateOne({ _id: 'admin' }, { $set: doc }, { upsert: true });
  return storedTag(doc);
}

export const isSetupPassword = next => Boolean(envPassword()) && safeEqual(next, envPassword());

export function newSessionToken(tag) {
  const body = `${Math.floor(Date.now() / 1000) + MAX_AGE}.${tag}`;
  return `${body}.${hmac(body)}`;
}

/** Returns { tag, setup, changedAt } for a valid session, or null. */
export async function adminSession() {
  if (!adminConfigured()) return null;
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value || '';
  const [exp, tag, sig] = token.split('.');
  if (!exp || !tag || !sig || !safeEqual(sig, hmac(`${exp}.${tag}`)) || Number(exp) < Date.now() / 1000) return null;
  try {
    const { doc, stored, setup } = await acceptedTags();
    if (tag !== stored && tag !== setup) return null;
    return { tag, setup: tag === setup, changedAt: doc && doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null };
  } catch (err) {
    console.error('[admin] could not check the session:', err);
    return null;
  }
}

export async function isAdmin() {
  return Boolean(await adminSession());
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: MAX_AGE,
};
