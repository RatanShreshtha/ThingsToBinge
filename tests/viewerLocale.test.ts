import { test } from 'node:test';
import assert from 'node:assert/strict';

import { resolveViewerLocale } from '../composables/useViewerLocale.ts';

const storage = () => {
  const items = new Map<string, string>();

  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    }
  };
};

test('parses and caches the lookup', async () => {
  const cache = storage();
  const expected = { region: 'DE', language: 'de' };

  assert.deepEqual(
    await resolveViewerLocale(cache, () => Promise.resolve({ country: 'DE', languages: 'de,en' })),
    expected
  );
  assert.deepEqual(await resolveViewerLocale(cache, () => Promise.reject(new Error('unused'))), expected);
});

test('falls back when the lookup fails', async () => {
  const fallback = { region: 'IN', language: 'en-IN' };

  assert.deepEqual(await resolveViewerLocale(storage(), () => Promise.reject(new Error('down'))), fallback);
  assert.deepEqual(await resolveViewerLocale(storage(), () => Promise.resolve({})), fallback);
});
