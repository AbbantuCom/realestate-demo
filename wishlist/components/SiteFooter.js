import Link from 'next/link';
import Brand from './Brand';
import { contactEmail } from '@/lib/site';

export default function SiteFooter({ demoUrl = '' }) {
  const email = contactEmail();
  return (
    <footer className="site-footer">
      <div className="container-wg">
        <div className="ft-top">
          <div style={{ maxWidth: 470 }}>
            <Brand light />
            <p className="ft-full mt-3 mb-2">Worldwide Estate Gateway for Architecture, Assets &amp; Technology</p>
            <p className="mb-0">A premium marketplace for property developers, vendors and construction companies. Built in Kampala.</p>
          </div>
          <div className="ft-links">
            <Link href="/join?type=developer">Developers</Link>
            <Link href="/join?type=vendor">Vendors</Link>
            <Link href="/join?type=construction">Construction companies</Link>
            <Link href="/contact">Contact the WeGaat team</Link>
            <a href={`mailto:${email}`}><i className="bi bi-envelope me-1" aria-hidden="true" />{email}</a>
            {demoUrl ? (
              <a href={demoUrl} target="_blank" rel="noopener">
                The demo
              </a>
            ) : null}
          </div>
        </div>
        <div className="ft-bottom">
          <span>Your details are used only to contact you about joining WeGaat.</span>
        </div>
      </div>
    </footer>
  );
}
