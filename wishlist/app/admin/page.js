import { adminSession, adminConfigured, MIN_PASSWORD } from '@/lib/auth';
import { getCollection, getMessages, getDemoEmails, serialize } from '@/lib/mongodb';
import { resendInfo, resendDomains } from '@/lib/email';
import { buildEmailSettings } from '@/lib/demoEmail';
import { loadEmailSettings, sharedDefaults } from '@/lib/emailTemplates';
import AdminLogin from './AdminLogin';
import { turnstileOn } from '@/lib/turnstile';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Wish list dashboard', robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }) {
  const sp = await searchParams;
  const session = await adminSession();
  if (!session) return <AdminLogin configured={adminConfigured()} siteKey={turnstileOn() ? (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '').trim() : ''} />;

  const resend = resendInfo();
  let entries = [], messages = [], demoHistory = [], dbError = '';
  let emailSettings = buildEmailSettings({ defaults: sharedDefaults() });
  try {
    const col = await getCollection();
    entries = (await col.find({}).sort({ createdAt: -1 }).limit(5000).toArray()).map(serialize);
    messages = (await (await getMessages()).find({}).sort({ createdAt: -1 }).limit(5000).toArray()).map(serialize);
    emailSettings = await loadEmailSettings();
    demoHistory = (await (await getDemoEmails()).find({}).sort({ createdAt: -1 }).limit(200).toArray()).map(serialize);
  } catch (err) {
    console.error('[admin] could not load entries:', err);
    dbError = err.message || 'Could not connect to the database.';
  }
  return (
    <AdminDashboard
      initialEntries={entries}
      initialMessages={messages}
      initialTab={['messages', 'demo'].includes(sp.tab) ? sp.tab : 'wishlist'}
      emailSettings={emailSettings}
      demoHistory={demoHistory}
      mailer={{ configured: resend.configured, fromEmail: resend.fromEmail, fromName: resend.fromName, fromSetting: resend.fromSetting, domains: resend.configured ? await resendDomains() : null }}
      siteUrl={(process.env.SITE_URL || '').replace(/\/$/, '')}
      dbError={dbError}
      setupPassword={session.setup}
      passwordChangedAt={session.changedAt}
      minPassword={MIN_PASSWORD}
    />
  );
}
