// Refresh public/articles-cache.json, the articles a fresh server shows until
// its first scrape succeeds, from a running copy of the site.
//
//   npm run dev                     (in another terminal)
//   npm run seed                    reads http://localhost:3000
//   npm run seed -- https://site    reads a deployed site
//
// Set CRON_SECRET to the site's secret to make it scrape now instead of
// returning data up to an hour old (not needed for the dev server).

import { writeFile } from 'node:fs/promises';

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '');
const headers = process.env.CRON_SECRET ? { Authorization: `Bearer ${process.env.CRON_SECRET}` } : {};
const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)/.test(base);
const url = `${base}/api/articles${isLocal || process.env.CRON_SECRET ? '?force=1' : ''}`;

const res = await fetch(url, { headers, signal: AbortSignal.timeout(120_000) });
if (!res.ok) {
  console.error(`${url} answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}

const { articles, fetchedAt } = await res.json();
if (!Array.isArray(articles) || articles.length === 0) {
  console.error('The site returned no articles; the seed file was left as it was.');
  process.exit(1);
}

const target = new URL('../public/articles-cache.json', import.meta.url);
await writeFile(target, JSON.stringify({ articles, fetchedAt }, null, 2) + '\n');
console.log(`Wrote ${articles.length} articles fetched at ${fetchedAt}.`);
