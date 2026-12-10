import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/*
  Health check: GET /api/health
  - Pings MongoDB, then reads one record id from the wish list collection.
  - Answers 200 with status "ok" only when the database has replied to both.
  - Answers 503 with status "error" if the database is unreachable, fails or takes
    longer than TIMEOUT_MS, so uptime monitors can alert you.
  The response never includes connection details or sign-up data.
*/

const TIMEOUT_MS = 5000;
const startedAt = Date.now();

const withTimeout = (promise, ms, label) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms} ms`)), ms))]);

async function checkDatabase() {
  const t0 = Date.now();
  const db = await withTimeout(getDb(), TIMEOUT_MS, 'Connecting to MongoDB');
  const connectMs = Date.now() - t0;

  const t1 = Date.now();
  const ping = await withTimeout(db.command({ ping: 1 }), TIMEOUT_MS, 'MongoDB ping');
  if (!ping || ping.ok !== 1) throw new Error('MongoDB did not confirm the ping');
  const pingMs = Date.now() - t1;

  const t2 = Date.now();
  await withTimeout(db.collection('wishlist').findOne({}, { projection: { _id: 1 } }), TIMEOUT_MS, 'MongoDB read');
  const readMs = Date.now() - t2;

  return { connectMs, pingMs, readMs };
}

function respond(body, status) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}

export async function GET() {
  const checkedAt = new Date().toISOString();
  const base = { service: 'wegaat-wishlist', checkedAt, uptimeSeconds: Math.round((Date.now() - startedAt) / 1000) };
  try {
    const timing = await checkDatabase();
    return respond({
      ...base,
      status: 'ok',
      database: { status: 'up', ping: 'ok', read: 'ok', ...timing, responseMs: timing.connectMs + timing.pingMs + timing.readMs },
    }, 200);
  } catch (err) {
    console.error('[health] database check failed:', err);
    const notConfigured = /MONGODB_CONNECTION_STRING is not set/.test(err.message || '');
    return respond({
      ...base,
      status: 'error',
      database: {
        status: 'down',
        error: notConfigured ? 'MONGODB_CONNECTION_STRING is not set' : 'The database did not respond. Check that MongoDB is running and reachable.',
      },
    }, 503);
  }
}

// Some uptime monitors use HEAD: same check, status code only.
export async function HEAD() {
  const res = await GET();
  return new Response(null, { status: res.status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
