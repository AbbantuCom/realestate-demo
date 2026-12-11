import Link from 'next/link';

export function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x=".5" y=".5" width="39" height="39" fill="none" stroke="#C8A77D" />
      <path d="M8 12l5.5 17L20 16l6.5 13L32 12" fill="none" stroke="#C8A77D" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

export default function Brand({ light = false, href = '/' }) {
  return (
    <Link href={href} className={`brand${light ? ' light' : ''}`} aria-label="WeGaat home">
      <BrandMark />
      <span className="brand-word">
        We<b>G</b>aat
      </span>
    </Link>
  );
}
