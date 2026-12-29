import type { CacheEntry } from './articleCache';

// ---------------------------------------------------------------------------
// A cache every server instance shares, so a cold start reads the last scrape
// instead of scraping again, and instances take turns scraping. It is Redis over
// Upstash's REST API (plain fetch, no client library). Without its environment
// variables the site still works, with each instance keeping its own cache.
// ---------------------------------------------------------------------------

export interface ArticleStore {
  read(): Promise<CacheEntry | null>;
  write(entry: CacheEntry): Promise<void>;
  /**
   * Claim the next scrape for `seconds`, across all instances. False means
   * another instance scraped or started scraping within that time.
   */
  tryLock(seconds: number): Promise<boolean>;
}

const ENTRY_KEY = 'lazynews:articles';
const LOCK_KEY = 'lazynews:scrape-lock';
// Kept long after it goes stale: old news beats an empty page if every scrape fails.
const ENTRY_TTL_SECONDS = 7 * 24 * 60 * 60;
const REQUEST_TIMEOUT_MS = 5_000;

export function createRedisStore(url: string, token: string, fetchImpl: typeof fetch = fetch): ArticleStore {
  const endpoint = url.replace(/\/+$/, '');

  async function command(args: (string | number)[]): Promise<unknown> {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args.map(String)),
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => null)) as { result?: unknown; error?: string } | null;
    if (!res.ok || !data || data.error) {
      throw new Error(`Redis ${args[0]} failed (${res.status}): ${data?.error ?? 'no response body'}`);
    }
    return data.result;
  }

  return {
    async read() {
      const raw = await command(['GET', ENTRY_KEY]);
      if (typeof raw !== 'string') return null;
      const entry = JSON.parse(raw) as CacheEntry;
      return Array.isArray(entry.articles) && !Number.isNaN(Date.parse(entry.fetchedAt)) ? entry : null;
    },
    async write(entry) {
      await command(['SET', ENTRY_KEY, JSON.stringify(entry), 'EX', ENTRY_TTL_SECONDS]);
    },
    async tryLock(seconds) {
      return (await command(['SET', LOCK_KEY, Date.now(), 'NX', 'EX', Math.max(1, Math.round(seconds))])) === 'OK';
    },
  };
}

/**
 * The shared store, if one is configured. Upstash's own variable names and the
 * ones Vercel's Upstash integration sets (KV_REST_API_*) both work.
 */
export function storeFromEnv(env: Record<string, string | undefined> = process.env): ArticleStore | null {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  return url && token ? createRedisStore(url, token) : null;
}
