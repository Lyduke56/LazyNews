// ---------------------------------------------------------------------------
// Near-duplicate stories: the same event reported by several outlets, or by
// two feeds of one outlet under slightly different headlines.
// ---------------------------------------------------------------------------

const STOPWORDS = new Set(
  ('a an the and or but of in on at to for from by with as is are was were be been being it its this that ' +
    'these those after before over under into about amid against says say said new will would could can ' +
    'has have had not no up out off than then more most what who why how when where which his her their ' +
    'they he she we you i our your us vs ' +
    // Dates say nothing about what a story is: "Love Knots, December 29, 2026" and
    // "Tuldok, December 29, 2026" are different comic strips.
    'january february march april may june july august september october november december ' +
    'jan feb mar apr jun jul aug sep sept oct nov dec monday tuesday wednesday thursday friday saturday sunday')
    .split(' '),
);
const YEAR = /^(19|20)\d\d$/;
/** Fewer shared words than this is never a duplicate, however short the headlines. */
const MIN_SHARED = 3;

const STEM_LENGTH = 5;

/** Milliseconds since the epoch, or 0 for a missing date (as in lib/ranking.ts; tests import this file alone). */
function publishedTime(date: string): number {
  const time = Date.parse(date);
  return Number.isNaN(time) ? 0 : time;
}

/**
 * Headline words that carry meaning: lowercase, without punctuation, stopwords or
 * plural "s", cut to their first five letters, a crude stem that makes "Serbia" and "Serbian",
 * or "kills" and "kill", the same word.
 */
export function titleWords(title: string): Set<string> {
  const words = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]s\b/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w) && !YEAR.test(w))
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w).slice(0, STEM_LENGTH));
  return new Set(words);
}

/**
 * How alike two headlines are: shared words over all words (Jaccard), or,
 * when one headline is short and nearly all its words appear in the other,
 * the share of the shorter one that matches. Headlines sharing fewer than
 * MIN_SHARED words score 0.
 */
export function titleSimilarity(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  if (shared < MIN_SHARED) return 0;
  const jaccard = shared / (a.size + b.size - shared);
  const containment = shared >= 4 ? shared / Math.min(a.size, b.size) : 0;
  return Math.max(jaccard, containment * 0.75);
}

/** Headlines at least this similar are taken to be the same story. */
export const DUPLICATE_THRESHOLD = 0.5;
/** Stories further apart than this are never merged, even with alike headlines. */
const MAX_APART_MS = 48 * 60 * 60 * 1000;

interface Dedupable {
  title: string;
  imageUrl: string;
  publishedAt: string;
}

/**
 * Keep one story per group of near-duplicates, in the order given. The first
 * story of a group stays in its place, but if it has no image and a later
 * duplicate does, the duplicate takes its place.
 */
export function dropNearDuplicates<T extends Dedupable>(articles: T[], threshold = DUPLICATE_THRESHOLD): T[] {
  const kept: { article: T; words: Set<string>; time: number }[] = [];

  for (const article of articles) {
    const words = titleWords(article.title);
    const time = publishedTime(article.publishedAt);
    const match = kept.find(
      (k) =>
        (!k.time || !time || Math.abs(k.time - time) <= MAX_APART_MS) &&
        titleSimilarity(k.words, words) >= threshold,
    );
    if (!match) kept.push({ article, words, time });
    // The group keeps matching on its first headline, so it cannot drift.
    else if (!match.article.imageUrl && article.imageUrl) match.article = article;
  }

  return kept.map((k) => k.article);
}
