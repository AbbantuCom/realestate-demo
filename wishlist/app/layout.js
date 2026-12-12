import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import './brand-tokens.css';
import './globals.css';

const site = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const metadata = {
  metadataBase: new URL(site),
  title: {
    default: 'WeGaat | Join the wish list for developers, vendors and builders',
    template: '%s | WeGaat',
  },
  description:
    'WeGaat (Worldwide Estate Gateway for Architecture, Assets & Technology) is a premium property marketplace for developers, vendors and construction companies in Uganda. Join the wish list for early access, founding pricing and a storefront we set up with you.',
  openGraph: {
    title: 'WeGaat | Showcase your properties and builds',
    description: 'Join the wish list for early access, founding pricing and hands-on setup.',
    type: 'website',
    siteName: 'WeGaat',
  },
};

export const viewport = { themeColor: '#651F35', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
