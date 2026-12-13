import fs from 'fs';
import path from 'path';
import { scrapeArticles } from './scraper';
import { createArticleCache, type CacheEntry } from './articleCache';

// ---------------------------------------------------------------------------
// The article cache shared by the page and the /api/articles route.
// It lives as long as the Node process, so it resets on cold starts; then the
// seed file is used until the first scrape succeeds.
// ---------------------------------------------------------------------------

// Seed path: read once on a cold start, never written
const SEED_PATH = path.join(process.cwd(), 'public', 'articles-cache.json');

function readSeedFile(): CacheEntry | null {
  try {
    const raw = fs.readFileSync(SEED_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as CacheEntry;
    return Array.isArray(parsed.articles) && parsed.articles.length && !isNaN(Date.parse(parsed.fetchedAt)) ? parsed : null;
  } catch {
    return null;
  }
}

const articleCache = createArticleCache(scrapeArticles, readSeedFile);

export function getArticles(force = false) {
  return articleCache.get(force);
}
