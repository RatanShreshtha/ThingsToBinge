import { test } from 'node:test';
import assert from 'node:assert/strict';

import { decodeParam, parseLocale } from '../server/utils/request.ts';

test('accepts real region and language codes', () => {
  for (const language of ['de', 'en-IN', 'fil', 'es-419']) {
    assert.deepEqual(parseLocale({ region: 'DE', language }), { region: 'DE', language });
  }
});

test('replaces junk with the default', () => {
  const fallback = { region: 'IN', language: 'en-IN' };

  assert.deepEqual(parseLocale({}), fallback);
  assert.deepEqual(parseLocale({ region: ['DE', 'FR'], language: 'x'.repeat(50) }), fallback);
  assert.deepEqual(parseLocale({ region: 'de', language: 'EN' }), fallback);
});

test('a malformed URL part decodes to nothing', () => {
  assert.equal(decodeParam('Science%20Fiction'), 'Science Fiction');
  assert.equal(decodeParam('%'), '');
});
