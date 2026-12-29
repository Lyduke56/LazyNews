import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRedisStore, storeFromEnv } from '../lib/articleStore.ts';

/** A fake Upstash REST endpoint backed by a Map. */
function fakeRedis() {
  const data = new Map();
  const calls = [];
  const fetchImpl = async (url, init) => {
    const args = JSON.parse(init.body);
    calls.push({ url, auth: init.headers.Authorization, args });
    const [cmd, key, value, ...rest] = args;
    let result = null;
    if (cmd === 'GET') result = data.get(key) ?? null;
    if (cmd === 'SET') {
      if (rest.includes('NX') && data.has(key)) result = null;
      else { data.set(key, value); result = 'OK'; }
    }
    return new Response(JSON.stringify({ result }), { status: 200 });
  };
  return { fetchImpl, calls, data };
}

test('writes and reads an entry, authenticated, as Redis string commands', async () => {
  const redis = fakeRedis();
  const store = createRedisStore('https://example.upstash.io/', 'tok', redis.fetchImpl);
  assert.equal(await store.read(), null);
  const entry = { articles: [{ id: 'a' }], fetchedAt: '2026-12-29T00:00:00.000Z' };
  await store.write(entry);
  assert.deepEqual(await store.read(), entry);
  assert.equal(redis.calls[0].url, 'https://example.upstash.io');
  assert.equal(redis.calls[0].auth, 'Bearer tok');
  assert.ok(redis.calls.every((c) => c.args.every((a) => typeof a === 'string')));
});

test('the lock is granted once until it expires', async () => {
  const store = createRedisStore('https://x', 't', fakeRedis().fetchImpl);
  assert.equal(await store.tryLock(300), true);
  assert.equal(await store.tryLock(300), false);
});

test('errors from Redis are thrown, for the cache to handle', async () => {
  const store = createRedisStore('https://x', 't', async () => new Response(JSON.stringify({ error: 'WRONGPASS' }), { status: 401 }));
  await assert.rejects(store.read(), /WRONGPASS/);
});

test('is configured from Upstash or Vercel KV variables, or not at all', () => {
  assert.equal(storeFromEnv({}), null);
  assert.ok(storeFromEnv({ UPSTASH_REDIS_REST_URL: 'https://x', UPSTASH_REDIS_REST_TOKEN: 't' }));
  assert.ok(storeFromEnv({ KV_REST_API_URL: 'https://x', KV_REST_API_TOKEN: 't' }));
});
