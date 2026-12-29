import type { Metadata } from 'next';
import { IBM_Plex_Serif, Inika } from 'next/font/google';
import './globals.css';

const ibm = IBM_Plex_Serif({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm',
});

const inika = Inika({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-inika',
});

// Set NEXT_PUBLIC_SITE_URL where the site is deployed; link previews need absolute URLs.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://lazynews.lyduke.com';
const DESCRIPTION =
  'The day\'s biggest stories from global and Philippine newsrooms, ranked by impact and summarized. Hide the outlets and topics you don\'t care about.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'LazyNews | Your Curated Banger Headlines',
    template: '%s | LazyNews',
  },
  description: DESCRIPTION,
  // The preview image comes from app/opengraph-image.tsx.
  openGraph: {
    title: 'LazyNews | Your Curated Banger Headlines',
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'LazyNews',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LazyNews | Your Curated Banger Headlines',
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${ibm.variable} ${inika.variable}`}>
      <body>{children}</body>
    </html>
  );
}
