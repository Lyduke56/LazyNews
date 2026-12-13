import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numbersToIds, pickCandidates, selectRankedIds, sortFeaturedFirst } from '../lib/ranking.ts';

const NOW = Date.parse('2026-12-12T12:00:00Z');
const hoursAgo = (h) => new Date(NOW - h * 3_600_000).toISOString();
const story = (id, sourceName, ageHours) => ({ id, sourceName, publishedAt: hoursAgo(ageHours) });
const ids = (articles) => articles.map((a) => a.id);

test('maps 1-based list numbers to IDs and drops anything outside the list', () => {
  assert.deepEqual(numbersToIds(['a', 'b', 'c'], [3, '1', 0, 4, 2.5, 'x', null]), ['c', 'a']);
  assert.deepEqual(numbersToIds(['a'], { 0: 1 }), []);
});

test('takes every feed\'s newest story before any feed\'s second story', () => {
  const articles = [
    story('bbc1', 'BBC', 1), story('bbc2', 'BBC', 2), story('bbc3', 'BBC', 3),
    story('gma1', 'GMA', 5), story('gma2', 'GMA', 6),
    story('rap1', 'Rappler', 4),
  ];
  assert.deepEqual(ids(pickCandidates(articles, 5, 24 * 3_600_000, 0, NOW)), ['bbc1', 'rap1', 'gma1', 'bbc2', 'gma2']);
});

test('orders each round by recency, not by feed list position', () => {
  const articles = [story('first-feed', 'A', 10), story('last-feed', 'Z', 1)];
  assert.deepEqual(ids(pickCandidates(articles, 2, 24 * 3_600_000, 0, NOW)), ['last-feed', 'first-feed']);
});

test('leaves out old stories unless too few fresh ones remain', () => {
  const articles = [story('fresh', 'A', 1), story('old', 'B', 48)];
  assert.deepEqual(ids(pickCandidates(articles, 5, 24 * 3_600_000, 1, NOW)), ['fresh']);
  assert.deepEqual(ids(pickCandidates(articles, 5, 24 * 3_600_000, 2, NOW)), ['fresh', 'old']);
});

test('keeps model order while discarding unknown and duplicate IDs', () => {
  assert.deepEqual(selectRankedIds(['a', 'b', 'c'], ['c', 'unknown', 'c', 'a'], 2), ['c', 'a']);
});

test('fills malformed or short rankings from candidate order', () => {
  assert.deepEqual(selectRankedIds(['a', 'b', 'c'], ['b', 12], 3), ['b', 'a', 'c']);
  assert.deepEqual(selectRankedIds(['a', 'b', 'c'], null, 2), ['a', 'b']);
});

test('shows the first ranked story before other featured and regular stories', () => {
  const articles = [
    { id: 'a', isBanger: true },
    { id: 'other', isBanger: false },
    { id: 'b', isBanger: true },
  ];
  assert.deepEqual(sortFeaturedFirst(articles, ['b', 'a']).map((a) => a.id), ['b', 'a', 'other']);
});
