import { adminSession, adminConfigured, MIN_PASSWORD } from '@/lib/auth';
import { getCollection, serialize } from '@/lib/mongodb';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Wish list dashboard', robots: { index: false, follow: false } };

export default async function AdminPage() {
  const session = await adminSession();
  if (!session) return <AdminLogin configured={adminConfigured()} />;

  let entries = [], dbError = '';
  try {
    const col = await getCollection();
    entries = (await col.find({}).sort({ createdAt: -1 }).limit(5000).toArray()).map(serialize);
  } catch (err) {
    console.error('[admin] could not load entries:', err);
    dbError = err.message || 'Could not connect to the database.';
  }
  return (
    <AdminDashboard
      initialEntries={entries}
      dbError={dbError}
      setupPassword={session.setup}
      passwordChangedAt={session.changedAt}
      minPassword={MIN_PASSWORD}
    />
  );
}
