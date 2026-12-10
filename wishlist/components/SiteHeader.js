'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Brand from './Brand';

const LINKS = [
  ['/#who', 'Who it is for'],
  ['/#features', 'What you get'],
  ['/#how', 'How it works'],
  ['/#faq', 'Questions'],
  ['/contact', 'Contact'],
];

export default function SiteHeader({ demoUrl = '', hideCta = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`site-header${scrolled || open ? ' scrolled' : ''}`}>
      <div className="container-wg">
        <div className="bar">
          <Brand />
          <ul className="site-nav">
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
          <div className="header-cta">
            {demoUrl ? (
              <a className="btn btn-line btn-sm" href={demoUrl} target="_blank" rel="noopener">
                View the demo
              </a>
            ) : null}
            {!hideCta ? (
              <Link className="btn btn-wg btn-sm" href="/join">
                Join the wish list
              </Link>
            ) : null}
            <button className="menu-btn" type="button" aria-expanded={open} aria-controls="mobileMenu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
              <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
            </button>
          </div>
        </div>
        <nav id="mobileMenu" className={`mobile-menu${open ? ' open' : ''}`} aria-label="Mobile">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          {demoUrl ? (
            <a href={demoUrl} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
              View the demo
            </a>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
