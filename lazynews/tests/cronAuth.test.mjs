import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAuthorizedCron } from '../lib/cronAuth.ts';

test('accepts only the bearer secret', () => {
  assert.equal(isAuthorizedCron('Bearer s3cret', 's3cret', true), true);
  assert.equal(isAuthorizedCron('Bearer wrong', 's3cret', true), false);
  assert.equal(isAuthorizedCron('s3cret', 's3cret', true), false);
  assert.equal(isAuthorizedCron(null, 's3cret', true), false);
});

test('without a secret, only development allows a forced refresh', () => {
  assert.equal(isAuthorizedCron(null, undefined, false), true);
  assert.equal(isAuthorizedCron('Bearer anything', undefined, true), false);
});
