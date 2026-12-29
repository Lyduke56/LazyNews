import fs from 'fs';
import path from 'path';
import type { Article } from '@/types/article';
import { scrapeArticles } from './scraper';
import { createArticleCache, type CacheEntry } from './articleCache';
import { storeFromEnv } from './articleStore';

// ---------------------------------------------------------------------------
// The article cache shared by the page and the /api/articles route.
// Each Node process keeps a copy in memory. With Upstash Redis configured
// (see lib/articleStore.ts) every instance shares the last scrape, so cold
// starts do not scrape again; without it, a cold start falls back to the seed
// file until its first scrape succeeds.
// ---------------------------------------------------------------------------

// Seed path: read once on a cold start, never written at runtime (see `npm run seed`)
const SEED_PATH = path.join(process.cwd(), 'public', 'articles-cache.json');

/** Only the fields an Article has, so an older seed file cannot leak extra ones to the page. */
function toArticle(a: Article): Article {
  return {
    id: a.id,
    title: a.title,
    summary: a.summary,
    imageUrl: a.imageUrl,
    topic: a.topic,
    isBanger: a.isBanger,
    publishedAt: a.publishedAt,
    sourceUrl: a.sourceUrl,
    sourceName: a.sourceName,
  };
}

function readSeedFile(): CacheEntry | null {
  try {
    const raw = fs.readFileSync(SEED_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as CacheEntry;
    if (!Array.isArray(parsed.articles) || !parsed.articles.length || isNaN(Date.parse(parsed.fetchedAt))) return null;
    return { articles: parsed.articles.map(toArticle), fetchedAt: parsed.fetchedAt };
  } catch {
    return null;
  }
}

const articleCache = createArticleCache(scrapeArticles, readSeedFile, { store: storeFromEnv() });

export function getArticles(force = false) {
  return articleCache.get(force);
}
