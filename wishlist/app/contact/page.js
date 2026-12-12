import SiteHeader from '@/components/SiteHeader';
import ContactForm from './ContactForm';
import { CONTACT_TOPICS, telDigits, waDigits } from '@/lib/fields';
import { contactEmail } from '@/lib/site';

export const metadata = {
  title: 'Contact the WeGaat team',
  description: 'Questions about WeGaat, pricing, a guided walkthrough or a partnership? Send the WeGaat team a message.',
};

export default async function ContactPage({ searchParams }) {
  const sp = await searchParams;
  const pick = v => (Array.isArray(v) ? v[0] : v) || '';
  const topic = CONTACT_TOPICS.some(t => t.value === pick(sp.topic)) ? pick(sp.topic) : '';
  const source = pick(sp.ref) === 'demo' ? 'demo' : 'website';
  const demoUrl = process.env.NEXT_PUBLIC_DEMO_URL || '';

  // Public details. Email always shows (info@wegaat.com unless CONTACT_EMAIL is set); the rest only when set.
  const email = contactEmail();
  const phone = (process.env.CONTACT_PHONE || '').trim();
  const whatsapp = (process.env.CONTACT_WHATSAPP || '').trim();
  const hours = (process.env.CONTACT_HOURS || '').trim();
  const direct = [
    email && { icon: 'bi-envelope', label: 'Email', value: email, href: `mailto:${email}` },
    phone && { icon: 'bi-telephone', label: 'Phone', value: phone, href: `tel:${telDigits(phone)}` },
    whatsapp && { icon: 'bi-whatsapp', label: 'WhatsApp', value: whatsapp, href: `https://wa.me/${waDigits(whatsapp)}`, external: true },
    hours && { icon: 'bi-clock', label: 'Hours', value: hours },
  ].filter(Boolean);

  return (
    <>
      <SiteHeader demoUrl={demoUrl} />
      <div className="join-wrap">
        <aside className="join-side">
          <div className="bg" aria-hidden="true">
            <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=70" alt="" />
          </div>
          <div className="join-side-inner">
            <span className="eyebrow light">{source === 'demo' ? 'From the WeGaat demo' : 'Talk to us'}</span>
            <h1>Contact the WeGaat team</h1>
            <p className="mb-0">Questions about joining, pricing, a guided walkthrough or a partnership? Send us a message and a real person on the team will reply.</p>
            {direct.length ? (
              <ul className="reach-list" aria-label="Other ways to reach WeGaat">
                {direct.map(d => (
                  <li key={d.label}>
                    <i className={`bi ${d.icon}`} aria-hidden="true" />
                    <div>
                      <span>{d.label}</span>
                      {d.href ? <a href={d.href} {...(d.external ? { target: '_blank', rel: 'noopener' } : {})}>{d.value}</a> : <strong>{d.value}</strong>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
            <ul className="next-list">
              <li><i className="bi bi-inbox" aria-hidden="true" /><div><strong>Your message reaches the team</strong><span>It goes straight to the people who run WeGaat.</span></div></li>
              <li><i className="bi bi-reply" aria-hidden="true" /><div><strong>We reply the way you choose</strong><span>Email, a phone call or WhatsApp.</span></div></li>
              <li><i className="bi bi-shield-check" aria-hidden="true" /><div><strong>Your details stay private</strong><span>Used only to answer you.</span></div></li>
            </ul>
          </div>
        </aside>
        <main className="join-main">
          <ContactForm initialTopic={topic} source={source} />
        </main>
      </div>
    </>
  );
}
