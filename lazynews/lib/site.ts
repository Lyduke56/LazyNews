/**
 * Where the site is deployed; link previews, the sitemap and robots.txt need
 * absolute URLs. Set NEXT_PUBLIC_SITE_URL to override.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://lazynews.lyduke.com').replace(/\/+$/, '');
