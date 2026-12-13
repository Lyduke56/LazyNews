export function selectRankedIds(candidateIds: string[], llmIds: unknown, count: number): string[] {
  const allowed = new Set(candidateIds);
  const selected: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(llmIds)) {
    for (const id of llmIds) {
      if (typeof id !== 'string' || !allowed.has(id) || seen.has(id)) continue;
      selected.push(id);
      seen.add(id);
      if (selected.length === count) return selected;
    }
  }

  for (const id of candidateIds) {
    if (seen.has(id)) continue;
    selected.push(id);
    seen.add(id);
    if (selected.length === count) break;
  }
  return selected;
}

/**
 * Map the model's 1-based list numbers back to candidate IDs. Anything that is
 * not a whole number within the list (including numeric strings like "3") is dropped.
 */
export function numbersToIds(candidateIds: string[], llmNumbers: unknown): string[] {
  if (!Array.isArray(llmNumbers)) return [];
  const ids: string[] = [];
  for (const value of llmNumbers) {
    const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value.trim()) : NaN;
    if (Number.isInteger(n) && n >= 1 && n <= candidateIds.length) ids.push(candidateIds[n - 1]);
  }
  return ids;
}

/** Milliseconds since the epoch, or 0 for a missing or unparseable date. */
export function publishedTime(date: string): number {
  const time = Date.parse(date);
  return Number.isNaN(time) ? 0 : time;
}

export function byNewest(a: { publishedAt: string }, b: { publishedAt: string }): number {
  return publishedTime(b.publishedAt) - publishedTime(a.publishedAt);
}

/**
 * Pick ranking candidates fairly across feeds: every feed's newest story comes
 * before any feed's second newest, and so on. Within each round the newest story
 * goes first, so a feed's place in the feed list gives it no advantage.
 * Stories older than maxAgeMs are left out, unless that would leave fewer than minCount.
 */
export function pickCandidates<T extends { sourceName: string; publishedAt: string }>(
  articles: T[], count: number, maxAgeMs: number, minCount = 0, now = Date.now(),
): T[] {
  const fresh = articles.filter((a) => now - publishedTime(a.publishedAt) <= maxAgeMs);
  const pool = fresh.length >= minCount ? fresh : articles;

  const byFeed = new Map<string, T[]>();
  for (const article of pool) {
    const list = byFeed.get(article.sourceName);
    if (list) list.push(article);
    else byFeed.set(article.sourceName, [article]);
  }
  const queues = [...byFeed.values()].map((list) => [...list].sort(byNewest));

  const picked: T[] = [];
  for (let round = 0; picked.length < count; round++) {
    const layer = queues.filter((q) => round < q.length).map((q) => q[round]).sort(byNewest);
    if (layer.length === 0) break;
    picked.push(...layer.slice(0, count - picked.length));
  }
  return picked;
}

export function sortFeaturedFirst<T extends { id: string; isBanger: boolean }>(
  articles: T[], rankedIds: string[],
): T[] {
  const rank = new Map(rankedIds.map((id, index) => [id, index]));
  return articles.sort((a, b) => {
    if (a.isBanger && b.isBanger) return (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity);
    return Number(b.isBanger) - Number(a.isBanger);
  });
}
