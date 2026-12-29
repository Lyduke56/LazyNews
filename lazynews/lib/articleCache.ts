import type { Article } from '../types/article';
import type { ArticleStore } from './articleStore';

export interface CacheEntry {
  articles: Article[];
  fetchedAt: string;
}

export interface CacheResult {
  entry: CacheEntry;
  /**
   * memory: this instance's copy, still fresh. store: picked up from the shared
   * store (another instance or the scheduled refresh scraped). seed: the file
   * bundled with the site. scrape: just scraped. stale: old data, because a
   * scrape failed or it is not yet time for another one.
   */
  source: 'memory' | 'store' | 'seed' | 'scrape' | 'stale';
}

export interface ArticleCacheOptions {
  /** How long articles count as fresh. */
  ttlMs?: number;
  /** A forced refresh only scrapes data older than this, and scrapes are at least this far apart. */
  refreshCooldownMs?: number;
  /** Shared by every instance; optional. */
  store?: ArticleStore | null;
  /** While its copy is stale, an instance checks the store at most this often. */
  storeCheckIntervalMs?: number;
}

export function createArticleCache(
  scrape: () => Promise<Article[]>,
  readSeed: () => CacheEntry | null,
  {
    ttlMs = 60 * 60 * 1000,
    refreshCooldownMs = 5 * 60 * 1000,
    store = null,
    storeCheckIntervalMs = 30 * 1000,
  }: ArticleCacheOptions = {},
) {
  let memoryCache: CacheEntry | null = null;
  let memorySource: 'memory' | 'store' | 'seed' = 'memory';
  let loaded = false;
  let inFlight: Promise<CacheResult> | null = null;
  let lastAttemptAt = 0;
  let lastStoreCheckAt = 0;

  const ageMs = (entry: CacheEntry) => Date.now() - new Date(entry.fetchedAt).getTime();
  const hasArticles = (entry: CacheEntry | null): entry is CacheEntry => !!entry?.articles.length;
  const isFresh = (entry: CacheEntry | null, maxAgeMs: number) => {
    if (!hasArticles(entry)) return false;
    const age = ageMs(entry);
    return age >= 0 && age < maxAgeMs;
  };

  // A store that is down must not take the site with it: reads miss, locks are granted.
  async function readStore(): Promise<CacheEntry | null> {
    if (!store) return null;
    try {
      return await store.read();
    } catch (err) {
      console.warn('[articleCache] Could not read the shared store:', err);
      return null;
    }
  }

  async function claimScrape(): Promise<boolean> {
    if (!store) return true;
    try {
      return await store.tryLock(refreshCooldownMs / 1000);
    } catch (err) {
      console.warn('[articleCache] Could not take the scrape lock; scraping anyway:', err);
      return true;
    }
  }

  /** Adopt the store's entry if it is newer than ours. */
  async function syncFromStore() {
    lastStoreCheckAt = Date.now();
    const shared = await readStore();
    if (hasArticles(shared) && (!memoryCache || Date.parse(shared.fetchedAt) > Date.parse(memoryCache.fetchedAt))) {
      memoryCache = shared;
      memorySource = 'store';
    }
  }

  const staleResult = (): CacheResult =>
    hasArticles(memoryCache)
      ? { entry: memoryCache, source: 'stale' }
      : { entry: { articles: [], fetchedAt: new Date(lastAttemptAt || Date.now()).toISOString() }, source: 'stale' };

  async function resolve(force: boolean): Promise<CacheResult> {
    const maxAgeMs = force ? refreshCooldownMs : ttlMs;

    // Cold start: the shared store first, then the bundled seed file.
    if (!loaded) {
      loaded = true;
      await syncFromStore();
      if (!memoryCache) {
        memoryCache = readSeed();
        memorySource = 'seed';
      }
    }
    if (isFresh(memoryCache, maxAgeMs)) return { entry: memoryCache!, source: memorySource };

    // Ours is stale; another instance may have refreshed the store since.
    if (store && Date.now() - lastStoreCheckAt >= storeCheckIntervalMs) {
      await syncFromStore();
      if (isFresh(memoryCache, maxAgeMs)) return { entry: memoryCache!, source: memorySource };
    }

    if (lastAttemptAt && Date.now() - lastAttemptAt < refreshCooldownMs) return staleResult();
    lastAttemptAt = Date.now();
    // Another instance holds the lock: it is scraping, or did within the cooldown.
    if (!(await claimScrape())) return staleResult();

    try {
      const articles = await scrape();
      if (articles.length) {
        memoryCache = { articles, fetchedAt: new Date().toISOString() };
        memorySource = 'memory';
        if (store) {
          await store.write(memoryCache).catch((err) =>
            console.warn('[articleCache] Could not save to the shared store:', err),
          );
        }
        return { entry: memoryCache, source: 'scrape' };
      }
      if (hasArticles(memoryCache)) return { entry: memoryCache, source: 'stale' };
      return { entry: { articles: [], fetchedAt: new Date().toISOString() }, source: 'scrape' };
    } catch (error) {
      if (hasArticles(memoryCache)) return { entry: memoryCache, source: 'stale' };
      throw error;
    }
  }

  /** Concurrent calls share one lookup, so a burst of requests scrapes once. */
  function get(force = false): Promise<CacheResult> {
    if (!inFlight) {
      inFlight = resolve(force).finally(() => {
        inFlight = null;
      });
    }
    return inFlight;
  }

  return { get };
}
