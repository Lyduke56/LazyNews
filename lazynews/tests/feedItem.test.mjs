import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleId, decodeEntities, largestMedia, makeSummary, stripHtml, upgradeImageUrl } from '../lib/feedItem.ts';

test('decodes numeric and named character references', () => {
  assert.equal(decodeEntities('Marcos&#8217;s &#8220;plan&#8221; &rsquo;26 &#x2014; done&hellip;'), 'Marcos’s “plan” ’26 — done…');
  assert.equal(decodeEntities('Q&amp;A &#038; more'), 'Q&A & more');
});

test('decodes only once and leaves unknown or invalid references alone', () => {
  assert.equal(decodeEntities('&amp;#8217;'), '&#8217;');
  assert.equal(decodeEntities('&notathing; &#0; &#xD800; &#99999999;'), '&notathing; &#0; &#xD800; &#99999999;');
});

test('strips tags, decodes entities and collapses whitespace', () => {
  assert.equal(stripHtml('<p>It&#8217;s&nbsp;&nbsp;here</p>\n<img src="x.jpg"> <b>now</b>'), 'It’s here now');
});

test('summaries keep whole sentences, or cut at a word boundary', () => {
  assert.equal(makeSummary('One. Two!'), 'One. Two!');
  const long = 'word '.repeat(100).trim();
  const cut = makeSummary(long);
  assert.ok(cut.endsWith('word…'));
  assert.ok(cut.length <= 301);
});

test('picks the widest media image and upgrades BBC thumbnails', () => {
  assert.equal(largestMedia([{ $: { url: 'a', width: '140' } }, { $: { url: 'b', width: '460' } }]), 'b');
  assert.equal(largestMedia({ $: { url: 'only' } }), 'only');
  assert.equal(largestMedia(undefined), '');
  assert.equal(
    upgradeImageUrl('https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/x.jpg'),
    'https://ichef.bbci.co.uk/ace/standard/976/cpsprodpb/x.jpg',
  );
});

test('article IDs are stable and depend on the link', () => {
  const a = articleId('Big News: Today!', 'https://example.com/1');
  assert.equal(a, articleId('Big News: Today!', 'https://example.com/1'));
  assert.match(a, /^big-news-today-[0-9a-f]{10}$/);
  assert.notEqual(a, articleId('Big News: Today!', 'https://example.com/2'));
  assert.match(articleId('日本のニュース', 'https://example.com/3'), /^[0-9a-f]{10}$/);
});
