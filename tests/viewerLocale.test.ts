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

test('uses the default language when the lookup has none', async () => {
  const locale = await resolveViewerLocale(storage(), () => Promise.resolve({ country: 'FR' }));

  assert.deepEqual(locale, { region: 'FR', language: 'en-IN' });
});

test('does not cache the fallback, so a later lookup can succeed', async () => {
  const cache = storage();

  await resolveViewerLocale(cache, () => Promise.reject(new Error('down')));
  const locale = await resolveViewerLocale(cache, () => Promise.resolve({ country: 'FR', languages: 'fr' }));

  assert.deepEqual(locale, { region: 'FR', language: 'fr' });
});

test('recovers from a corrupted cache', async () => {
  const cache = storage();
  cache.setItem('viewerLocale', '{broken');

  const locale = await resolveViewerLocale(cache, () => Promise.resolve({ country: 'FR', languages: 'fr' }));

  assert.deepEqual(locale, { region: 'FR', language: 'fr' });
});

test('keeps the looked-up locale when storage is full or blocked', async () => {
  const blocked = () => {
    throw new Error('blocked');
  };

  const locale = await resolveViewerLocale({ getItem: blocked, setItem: blocked }, () =>
    Promise.resolve({ country: 'FR', languages: 'fr' })
  );

  assert.deepEqual(locale, { region: 'FR', language: 'fr' });
});
