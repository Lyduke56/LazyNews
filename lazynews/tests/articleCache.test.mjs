import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createArticleCache } from '../lib/articleCache.ts';

const article = { id: 'story' };

test('coalesces concurrent scrapes and applies the forced-refresh cooldown', async () => {
  let scrapeCount = 0;
  let release;
  const scrape = () => {
    scrapeCount++;
    return new Promise((resolve) => { release = () => resolve([article]); });
  };
  const cache = createArticleCache(scrape, () => null);
  const first = cache.get();
  const second = cache.get(true);
  await new Promise((resolve) => setImmediate(resolve)); // the cache checks the store before scraping
  assert.equal(scrapeCount, 1);
  release();
  assert.equal((await first).source, 'scrape');
  assert.equal((await second).source, 'scrape');
  assert.equal((await cache.get(true)).source, 'memory');
  assert.equal(scrapeCount, 1);
});

test('returns stale seed data when a scrape fails', async () => {
  const seed = { articles: [article], fetchedAt: '2020-01-01T00:00:00.000Z' };
  let attempts = 0;
  const cache = createArticleCache(async () => { attempts++; throw new Error('feed offline'); }, () => seed);
  const result = await cache.get();
  assert.equal(result.source, 'stale');
  assert.deepEqual(result.entry, seed);
  assert.equal((await cache.get(true)).source, 'stale');
  assert.equal(attempts, 1);
});

test('does not repeatedly scrape when no fallback exists', async () => {
  let attempts = 0;
  const cache = createArticleCache(async () => { attempts++; throw new Error('feed offline'); }, () => null);
  await assert.rejects(cache.get(), /feed offline/);
  assert.equal((await cache.get(true)).entry.articles.length, 0);
  assert.equal(attempts, 1);
});

/** An in-memory stand-in for the shared Redis store. */
function memoryStore(initial = null) {
  let entry = initial;
  let lockedUntil = 0;
  return {
    writes: 0,
    async read() { return entry; },
    async write(e) { entry = e; this.writes++; },
    async tryLock(seconds) {
      if (Date.now() < lockedUntil) return false;
      lockedUntil = Date.now() + seconds * 1000;
      return true;
    },
    peek: () => entry,
  };
}

test('a cold start uses fresh articles from the shared store instead of scraping', async () => {
  const shared = { articles: [article], fetchedAt: new Date().toISOString() };
  let scrapes = 0;
  const cache = createArticleCache(async () => { scrapes++; return [article]; }, () => null, { store: memoryStore(shared) });
  const result = await cache.get();
  assert.equal(result.source, 'store');
  assert.deepEqual(result.entry, shared);
  assert.equal(scrapes, 0);
});

test('a scrape is saved to the shared store', async () => {
  const store = memoryStore();
  const cache = createArticleCache(async () => [article], () => null, { store });
  assert.equal((await cache.get()).source, 'scrape');
  assert.equal(store.writes, 1);
  assert.deepEqual(store.peek().articles, [article]);
});

test('only one instance scrapes while the lock is held; the others serve what they have', async () => {
  const store = memoryStore();
  const seed = () => ({ articles: [article], fetchedAt: '2020-01-01T00:00:00.000Z' });
  let scrapes = 0;
  const scrape = async () => { scrapes++; throw new Error('feeds down'); };
  const a = createArticleCache(scrape, seed, { store });
  const b = createArticleCache(scrape, seed, { store });
  assert.equal((await a.get()).source, 'stale');
  assert.equal((await b.get()).source, 'stale');
  assert.equal(scrapes, 1);
});

test('a store that is down does not break the site', async () => {
  const broken = {
    read: async () => { throw new Error('down'); },
    write: async () => { throw new Error('down'); },
    tryLock: async () => { throw new Error('down'); },
  };
  const cache = createArticleCache(async () => [article], () => null, { store: broken });
  const result = await cache.get();
  assert.equal(result.source, 'scrape');
  assert.deepEqual(result.entry.articles, [article]);
});
