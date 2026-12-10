import SiteHeader from '@/components/SiteHeader';
import JoinForm from './JoinForm';
import { BUSINESS_TYPES } from '@/lib/fields';

export const metadata = {
  title: 'Join the wish list',
  description: 'Developers, vendors and construction companies: join the WeGaat wish list and we will contact you to set up your storefront.',
};

export default async function JoinPage({ searchParams }) {
  const sp = await searchParams;
  const pick = v => (Array.isArray(v) ? v[0] : v) || '';
  const type = BUSINESS_TYPES.some(t => t.value === pick(sp.type)) ? pick(sp.type) : '';
  const source = pick(sp.ref) === 'demo' ? 'demo' : 'website';
  const demoUrl = process.env.NEXT_PUBLIC_DEMO_URL || '';

  return (
    <>
      <SiteHeader demoUrl={demoUrl} hideCta />
      <div className="join-wrap">
        <aside className="join-side">
          <div className="bg" aria-hidden="true">
            <img src="https://images.unsplash.com/photo-1567684014761-b65e2e59b9eb?auto=format&fit=crop&w=900&q=70" alt="" />
          </div>
          <div className="join-side-inner">
            <span className="eyebrow light">{source === 'demo' ? 'Enjoyed the demo?' : 'WeGaat wish list'}</span>
            <h1>{source === 'demo' ? 'Request to subscribe to WeGaat' : 'Join the wish list'}</h1>
            <p className="mb-0">Tell us about your business. We will contact you to set up your storefront, load your listings and invite your team.</p>
            <ol>
              <li><strong>Tell us who you are</strong><span>Developer, vendor or construction company.</span></li>
              <li><strong>Share how to reach you</strong><span>We contact you the way you prefer.</span></li>
              <li><strong>Describe what you would showcase</strong><span>So we can prepare your setup before we call.</span></li>
            </ol>
          </div>
        </aside>
        <main className="join-main">
          <JoinForm initialType={type} source={source} />
        </main>
      </div>
    </>
  );
}
