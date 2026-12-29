# LazyNews

The day's biggest stories from global and Philippine newsrooms on one page.
LazyNews reads about 30 RSS feeds (BBC, NY Times, The Guardian, Rappler,
Inquirer, Philstar, GMA). Gemini picks the ten most significant stories as
**banger headlines**, and everything else goes into a searchable grid you can
filter by topic.

The app is a Next.js 16 site in [`lazynews/`](lazynews/).

## How it works

```
RSS feeds ──► lib/scraper.ts ──► lib/articleCache.ts ──► page + /api/articles
               parse, clean,       memory → Redis →
               dedupe, classify,   seed file
               rank with Gemini
```

- **Scraping** ([`lib/scraper.ts`](lazynews/lib/scraper.ts)): fetches every feed in
  [`lib/feeds.ts`](lazynews/lib/feeds.ts) in parallel. It cleans titles and summaries, merges
  near-duplicate stories ([`lib/dedupe.ts`](lazynews/lib/dedupe.ts)) and assigns topics
  ([`lib/topics.ts`](lazynews/lib/topics.ts)). Gemini then ranks about 30 recent
  candidates from different feeds, and the top 10 become the bangers. Without a
  Gemini key, the newest candidates are used.
- **Caching** ([`lib/articleCache.ts`](lazynews/lib/articleCache.ts)): articles count as
  fresh for an hour. Each server instance keeps a copy in memory. With Upstash
  Redis configured, all instances share the last scrape, and a lock lets at most
  one of them scrape every 5 minutes. Without Redis, a cold start shows the
  bundled seed file ([`public/articles-cache.json`](lazynews/public/articles-cache.json))
  until its first scrape succeeds.
- **Refreshing**: a GitHub Actions job
  ([`refresh-news.yml`](.github/workflows/refresh-news.yml)) calls
  `/api/articles?force=1` with the cron secret. It runs only by hand for now; its
  hourly schedule is commented out until the secrets are in place (see the
  workflow file). Until then, articles refresh when a visit finds them over an
  hour old. Visitors can't force a scrape. The Refresh button re-reads the shared
  cache.
- **Reader features**: the topic, search and page are kept in the URL
  (`?topic=Sports&q=nba&page=2`). Search covers the banger headlines too. The
  Customize button hides outlets or topics; the choice is saved in that browser's
  localStorage. Animations follow the system's reduce-motion setting.

## Running locally

Requires Node 22.6 or newer (the tests use Node's built-in TypeScript support).

```bash
cd lazynews
npm install
cp .env.example .env.local   # then fill in what you have; everything is optional
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm test` | Unit tests in `tests/` (Node's test runner) |
| `npm run seed` | Rewrite the seed file from a running site (see below) |

### Environment variables

| Variable | Needed for | Without it |
| --- | --- | --- |
| `GEMINI_API_KEY` | Ranking the banger headlines | The newest stories from different feeds are used |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (or Vercel's `KV_REST_API_URL`, `KV_REST_API_TOKEN`) | Sharing the cache between server instances | Each instance scrapes on its own after a cold start |
| `CRON_SECRET` | Allowing `?force=1` (the scheduled refresh) | Forced refreshes are refused in production and allowed in development |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs in link previews | `https://lazynews.lyduke.com` |

### Refreshing the seed file

The seed file is only a fallback for a server that has no cache yet, but a recent
one makes a better first impression. With the dev server running:

```bash
npm run seed                                            # from http://localhost:3000
CRON_SECRET=… npm run seed -- https://your-site.example # or from the live site
```

## Continuous integration

[`ci.yml`](.github/workflows/ci.yml) runs lint, typecheck, tests and a production
build on every pull request and every push to `main`.

## Adding a feed

Add an entry to `RSS_FEEDS` in [`lib/feeds.ts`](lazynews/lib/feeds.ts) with its
outlet and default topic. General news feeds use `World` or `Philippines`, and
their stories are classified by keyword. If the outlet serves images from a new
domain, add it to [`lib/imageHosts.ts`](lazynews/lib/imageHosts.ts) so Next can
optimize them.
