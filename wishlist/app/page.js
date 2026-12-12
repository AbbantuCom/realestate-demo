import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { contactEmail } from '@/lib/site';

const img = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;
const demoUrl = process.env.NEXT_PUBLIC_DEMO_URL || '';

const AUDIENCES = [
  {
    type: 'developer',
    badge: 'Developers',
    title: 'Property developers',
    img: '1515263487990-61b07816b324',
    text: 'Sell units before the last slab is cast. Give every project a home that buyers trust.',
    points: ['Off-plan and completed projects, each with its own page', 'Live unit availability and price lists', 'Leads per project, routed to the right salesperson'],
    cta: 'Join as a developer',
  },
  {
    type: 'vendor',
    badge: 'Vendors',
    title: 'Vendors and agencies',
    img: '1512917774080-9991f1c4c750',
    text: 'Homes, apartments, rentals and land, presented the way premium property should be.',
    points: ['A storefront and catalogue in your own name', 'Viewing requests and enquiries in one inbox', 'Personal links for every agent on your team'],
    cta: 'Join as a vendor',
  },
  {
    type: 'construction',
    badge: 'Builders',
    title: 'Construction companies',
    img: '1541888946425-d81bb19240f5',
    text: 'Show the work behind the walls. Win clients with a portfolio that proves what you deliver.',
    points: ['Completed and ongoing project portfolio', 'Services clients can request a quote for', 'Progress photos for every project'],
    cta: 'Join as a builder',
  },
];

const FEATURES = [
  ['bi-shop', 'Your own storefront', 'A company profile with your logo, story, catalogue and contact details, on a marketplace built only for property.'],
  ['bi-calendar-check', 'Viewing requests', 'Buyers book a viewing straight from your listing, and you confirm it from your dashboard.'],
  ['bi-people-fill', 'Team seats and roles', 'Invite your sales team with the right permissions. Everyone works from one account you control.'],
  ['bi-link-45deg', 'Personal sales links', 'Each salesperson shares a link with their face on it. Enquiries through it go straight to them.'],
  ['bi-inbox', 'One lead inbox', 'Every enquiry, viewing request and quote request in one place, showing who it was sent to.'],
  ['bi-patch-check', 'Verified badge', 'We verify your business so buyers can tell a real developer from a listing they cannot trust.'],
];

const STEPS = [
  ['Join the wish list', 'Tell us about your business and what you would like to showcase. It takes about three minutes.'],
  ['We call you', 'A member of the WeGaat team contacts you the way you prefer: WhatsApp, phone or email.'],
  ['We set you up', 'We build your storefront with you, load your listings or projects and invite your team.'],
  ['Go live', 'Your storefront goes live on WeGaat and enquiries start arriving in your inbox.'],
];

const FAQ = [
  ['What is WeGaat?', 'WeGaat, short for Worldwide Estate Gateway for Architecture, Assets & Technology, is a property marketplace where developers, vendors and construction companies each get a premium storefront for their projects, homes and services, with tools to handle the enquiries that come in.'],
  ['How much does WeGaat cost?', 'We share pricing when we contact you, based on your business and the size of your team. Joining the wish list does not commit you to anything, and founding members are offered special pricing before WeGaat opens to everyone.'],
  ['Who will contact me, and when?', 'A member of the WeGaat team will reach out using the contact method and time you choose in the form, to understand your business and plan your setup.'],
  ['Can my whole sales team use it?', 'Yes. Accounts come with seats for your team. Each person signs in with their own permissions, and each salesperson can have a personal link that sends enquiries to them.'],
  ['Can I see how it works first?', demoUrl ? 'Yes. Open the interactive demo from the top of this page. Everything in it is sample data, so you can click around freely.' : 'Yes. Ask for the interactive demo when we contact you. Everything in it is sample data, so you can explore freely.'],
  ['What happens to my information?', 'We use the details you share only to contact you about joining WeGaat and to prepare your storefront. We do not sell or share them.'],
];

export default function Home() {
  return (
    <>
      <SiteHeader demoUrl={demoUrl} />
      <main>
        <section className="hero">
          <div className="container-wg">
            <div>
              <h1>
                Showcase your developments, homes and builds <em>where buyers look first.</em>
              </h1>
              <p className="lead-wg">
                WeGaat is a premium marketplace for property developers, vendors and construction companies. Join the wish list for early access, founding pricing and a storefront we set up with you.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-gold btn-lg" href="/join">
                  Join the wish list
                </Link>
                {demoUrl ? (
                  <a className="btn btn-line-light btn-lg" href={demoUrl} target="_blank" rel="noopener">
                    Explore the live demo
                  </a>
                ) : (
                  <a className="btn btn-line-light btn-lg" href="#how">
                    How it works
                  </a>
                )}
              </div>
              <div className="hero-note">
                <span><i className="bi bi-check2" aria-hidden="true" />No commitment</span>
                <span><i className="bi bi-check2" aria-hidden="true" />Setup done with you</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-photo">
                <img src={img('1545324418-cc1a3fa10c00', 1000)} alt="A modern apartment building at dusk" fetchPriority="high" />
                <div className="hero-tag">
                  <small>Off-plan</small>
                  <strong>Phase two now selling</strong>
                </div>
              </div>
              <div className="float-card fc-a">
                <div className="fc-icon"><i className="bi bi-person-check" aria-hidden="true" /></div>
                <div>
                  <div className="fc-title">New enquiry via your sales link</div>
                  <div className="fc-sub">Sent straight to the right person</div>
                </div>
              </div>
              <div className="float-card fc-b">
                <div className="fc-icon"><i className="bi bi-calendar-check" aria-hidden="true" /></div>
                <div>
                  <div className="fc-title">Viewing booked for Saturday</div>
                  <div className="fc-sub">3 bedroom unit, floor 4</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="proof" aria-label="Highlights">
          <div className="container-wg">
            {[
              ['bi-shop', 'Custom storefront', 'Not just another listing'],
              ['bi-person-badge', 'Links for each salesperson', 'With their face on it'],
              ['bi-inbox', 'Every lead in one inbox', 'And who it was sent to'],
            ].map(([icon, a, b]) => (
              <div className="proof-item" key={a}>
                <i className={`bi ${icon}`} aria-hidden="true" />
                <div><strong>{a}</strong>{b}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="section" id="who">
          <div className="container-wg">
            <div className="sec-head">
              <span className="eyebrow">Who it is for</span>
              <h2>Built for the people who build, sell and develop property.</h2>
              <p className="lead-wg mb-0">Choose the one that describes you. The form adapts to your business.</p>
            </div>
            <div className="aud-grid">
              {AUDIENCES.map(a => (
                <article className="aud-card" key={a.type}>
                  <div className="aud-img">
                    <img src={img(a.img, 800)} alt="" loading="lazy" />
                    <span className="aud-badge">{a.badge}</span>
                  </div>
                  <div className="aud-body">
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                    <ul className="check-list">
                      {a.points.map(p => (
                        <li key={p}><i className="bi bi-check2" aria-hidden="true" />{p}</li>
                      ))}
                    </ul>
                    <Link className="btn btn-line" href={`/join?type=${a.type}`}>{a.cta}</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-ivory" id="features">
          <div className="container-wg">
            <div className="sec-head">
              <span className="eyebrow">What you get</span>
              <h2>Everything a serious property business needs to be found and trusted.</h2>
            </div>
            <div className="feat-grid">
              {FEATURES.map(([icon, t, d]) => (
                <div className="feat" key={t}>
                  <i className={`bi ${icon}`} aria-hidden="true" />
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="how">
          <div className="container-wg">
            <div className="sec-head">
              <span className="eyebrow">How it works</span>
              <h2>From wish list to live storefront, with a person helping you at every step.</h2>
            </div>
            <div className="steps">
              {STEPS.map(([t, d]) => (
                <div className="step" key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-tight">
          <div className="container-wg">
            <div className="offer">
              <div>
                <span className="eyebrow light">Founding members</span>
                <h2>Join early and help shape WeGaat.</h2>
                <p className="mb-4">The first developers, vendors and builders on the wish list get more than early access.</p>
                <Link className="btn btn-gold" href="/join">Reserve your place</Link>
              </div>
              <ul>
                <li><i className="bi bi-award" aria-hidden="true" /><div><strong>Founding pricing</strong><span>A special rate offered to wish list members first.</span></div></li>
                <li><i className="bi bi-headset" aria-hidden="true" /><div><strong>Setup done with you</strong><span>We load your listings, projects and team for you.</span></div></li>
                <li><i className="bi bi-megaphone" aria-hidden="true" /><div><strong>Featured at launch</strong><span>Early storefronts get extra visibility when we open.</span></div></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="container-wg">
            <div className="sec-head center">
              <span className="eyebrow">Questions</span>
              <h2>Good to know</h2>
            </div>
            <div className="faq">
              {FAQ.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
            <div className="contact-box" id="contact">
              <div>
                <h3>Still have a question?</h3>
                <p>Ask about pricing, a guided walkthrough or a partnership. A real person on the team will reply. You can also email us at <a href={`mailto:${contactEmail()}`}>{contactEmail()}</a>.</p>
              </div>
              <div className="actions">
                <Link className="btn btn-wg" href="/contact">Contact the WeGaat team</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container-wg">
            <span className="eyebrow">Join the wish list</span>
            <h2>Put your properties and projects in front of the right buyers.</h2>
            <p className="lead-wg">Tell us who you are. We will be in touch to set you up.</p>
            <div className="type-links">
              <Link className="btn btn-wg" href="/join?type=developer">I am a developer</Link>
              <Link className="btn btn-wg" href="/join?type=vendor">I am a vendor</Link>
              <Link className="btn btn-wg" href="/join?type=construction">I am a construction company</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter demoUrl={demoUrl} />
    </>
  );
}
