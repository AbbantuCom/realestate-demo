import 'server-only';
import { MongoClient } from 'mongodb';

// One client per server instance. On Vercel a warm function reuses it between requests,
// and in development the global cache survives hot reloads.
const g = globalThis;

// Database name: taken from the connection string when it has one
// (mongodb+srv://user:pass@host/DBNAME?...), otherwise "wegaat".
function databaseName(uri) {
  const m = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/);
  return m ? decodeURIComponent(m[1]) : 'wegaat';
}

export async function getDb() {
  const uri = (process.env.MONGODB_CONNECTION_STRING || '').trim();
  if (!uri) throw new Error('MONGODB_CONNECTION_STRING is not set. Add it to .env.local (local) or the Vercel project settings.');
  if (!g._wishlistMongo) {
    const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000, appName: 'wegaat-wishlist' });
    g._wishlistMongo = client.connect().then(async c => {
      const db = c.db(databaseName(uri));
      const col = db.collection('wishlist');
      await col.createIndex({ email: 1 }, { unique: true });
      await col.createIndex({ createdAt: -1 });
      await db.collection('messages').createIndex({ createdAt: -1 });
      await db.collection('demoEmails').createIndex({ createdAt: -1 });
      await db.collection('demoEmails').createIndex({ email: 1 });
      return db;
    }).catch(err => {
      g._wishlistMongo = null; // allow a retry on the next request
      throw err;
    });
  }
  return g._wishlistMongo;
}

// Wish list sign-ups.
export async function getCollection() {
  return (await getDb()).collection('wishlist');
}

// Messages sent with the "Contact the WeGaat team" form.
export async function getMessages() {
  return (await getDb()).collection('messages');
}

// Log of demo link emails sent from the dashboard (one record per person per send).
export async function getDemoEmails() {
  return (await getDb()).collection('demoEmails');
}

// Dashboard settings, such as the admin password hash and the demo email template.
export async function getSettings() {
  return (await getDb()).collection('settings');
}

// Strips Mongo types so the record can be passed to client components and JSON.
export function serialize(doc) {
  if (!doc) return null;
  const { _id, createdAt, updatedAt, ...rest } = doc;
  return {
    id: String(_id),
    ...rest,
    createdAt: createdAt ? new Date(createdAt).toISOString() : null,
    updatedAt: updatedAt ? new Date(updatedAt).toISOString() : null,
  };
}
