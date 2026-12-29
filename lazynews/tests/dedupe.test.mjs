import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dropNearDuplicates, titleSimilarity, titleWords } from '../lib/dedupe.ts';

const story = (title, imageUrl = '', publishedAt = '2026-12-29T08:00:00Z') => ({ title, imageUrl, publishedAt });
const titles = (list) => list.map((a) => a.title);

test('headline words ignore case, punctuation, stopwords, plurals and dates, and are cut to a stem', () => {
  assert.deepEqual([...titleWords("The Senate's vote on tariffs: what it means")], ['senat', 'vote', 'tarif', 'mean']);
  assert.deepEqual([...titleWords('Serbian blasts kill 11, December 29, 2026')], ['serbi', 'blast', 'kill', '11', '29']);
});

test('headlines that share only a date are different stories', () => {
  assert.equal(dropNearDuplicates([story('Love Knots, December 29, 2026'), story('Tuldok, December 29, 2026')]).length, 2);
});

test('the same event worded differently by two outlets is kept once', () => {
  const list = [
    story('Blast at Serbia explosives factory kills 11 and injures more than 1,700'),
    story('Blasts at Serbian Explosives Factory Kill at Least 11 and Injure Hundreds'),
    story('Belgium\'s prime minister resigns after failed budget negotiations'),
    story('Belgian Prime Minister Resigns as Budget Woes Topple Government'),
  ];
  assert.equal(dropNearDuplicates(list).length, 2);
});

test('the same event under slightly different headlines is kept once', () => {
  const list = [
    story('Magnitude 7.1 earthquake strikes off Mindanao coast'),
    story('Earthquake of magnitude 7.1 strikes off the coast of Mindanao'),
    story('Peso closes higher against the dollar'),
  ];
  assert.deepEqual(titles(dropNearDuplicates(list)), [
    'Magnitude 7.1 earthquake strikes off Mindanao coast',
    'Peso closes higher against the dollar',
  ]);
});

test('different stories that share a few words are both kept', () => {
  const list = [
    story('Trump announces new tariffs on Chinese steel'),
    story('Trump meets Chinese leader at summit in Seoul'),
  ];
  assert.equal(dropNearDuplicates(list).length, 2);
  assert.ok(titleSimilarity(titleWords(list[0].title), titleWords(list[1].title)) < 0.5);
});

test('a duplicate with an image replaces a first story without one', () => {
  const list = [story('Typhoon Ada makes landfall in Samar'), story('Typhoon Ada makes landfall in Samar province', 'img.jpg')];
  const kept = dropNearDuplicates(list);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].imageUrl, 'img.jpg');
});

test('alike headlines days apart are separate stories', () => {
  const list = [
    story('Typhoon makes landfall in Samar', '', '2026-12-20T08:00:00Z'),
    story('Typhoon makes landfall in Samar', '', '2026-12-29T08:00:00Z'),
  ];
  assert.equal(dropNearDuplicates(list).length, 2);
});
