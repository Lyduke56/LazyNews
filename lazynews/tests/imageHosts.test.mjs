import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOptimizableImage } from '../lib/imageHosts.ts';
import { formatRelativeTime } from '../lib/formatDate.ts';

test('only https images from listed hosts and their subdomains are optimized', () => {
  assert.equal(isOptimizableImage('https://ichef.bbci.co.uk/ace/standard/976/x.jpg'), true);
  assert.equal(isOptimizableImage('https://newsinfo.inquirer.net/files/x.jpg'), true);
  assert.equal(isOptimizableImage('http://ichef.bbci.co.uk/x.jpg'), false);
  assert.equal(isOptimizableImage('https://evil-bbci.co.uk/x.jpg'), false);
  assert.equal(isOptimizableImage('https://bbci.co.uk.evil.com/x.jpg'), false);
  assert.equal(isOptimizableImage('not a url'), false);
});

test('relative time uses the given current time', () => {
  const now = Date.parse('2026-12-13T12:00:00Z');
  assert.equal(formatRelativeTime('2026-12-13T11:59:30Z', now), 'just now');
  assert.equal(formatRelativeTime('2026-12-13T11:15:00Z', now), '45m ago');
  assert.equal(formatRelativeTime('2026-12-13T09:00:00Z', now), '3h ago');
});
