import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createTmdb } from '../server/utils/tmdb.ts';

type Call = { url: string; query: Record<string, unknown> };

const fake = (respond: (call: Call) => unknown, baseUrl?: string) => {
  const calls: Call[] = [];
  const tmdb = createTmdb({ apiKey: 'KEY', baseUrl }, (url, { query }) => {
    calls.push({ url, query });
    return Promise.resolve(respond({ url, query }));
  });

  return { tmdb, calls };
};

test('uses the public base URL unless one is configured', async () => {
  const standard = fake(() => ({ genres: [] }));
  const custom = fake(() => ({ genres: [] }), 'http://tmdb.local');

  await standard.tmdb.genres('tv');
  await custom.tmdb.genres('movie');

  assert.equal(standard.calls[0].url, 'https://api.themoviedb.org/3/genre/tv/list');
  assert.equal(custom.calls[0].url, 'http://tmdb.local/genre/movie/list');
});

test('discover sends its filters, and a caller cannot override the key', async () => {
  const { tmdb, calls } = fake(() => ({}));

  await tmdb.discover('movie', { page: 2, api_key: 'other' });

  assert.deepEqual(calls[0].query, { page: 2, api_key: 'KEY' });
});

test('details asks once when the translation has an overview', async () => {
  const { tmdb, calls } = fake(() => ({ overview: 'Hallo' }));

  assert.deepEqual(await tmdb.details('tv', '42', 'de'), { overview: 'Hallo' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].query.language, 'de');
  assert.equal(calls[0].query.append_to_response, 'credits,watch/providers');
});

test('details falls back to the default language without a translation', async () => {
  const { tmdb, calls } = fake(({ query }) => ({ overview: query.language ? '' : 'Hello' }));

  assert.deepEqual(await tmdb.details('movie', '42', 'xx'), { overview: 'Hello' });
  assert.equal(calls.length, 2);
  assert.equal('language' in calls[1].query, false);
});

test('a TMDB 404 stays a 404, everything else is a 502', async () => {
  for (const [upstream, expected] of [
    [404, 404],
    [401, 502],
    [429, 502],
    [undefined, 502]
  ]) {
    const tmdb = createTmdb({ apiKey: 'KEY' }, () =>
      Promise.reject(Object.assign(new Error('x'), { statusCode: upstream }))
    );

    await assert.rejects(tmdb.genres('movie'), { statusCode: expected });
  }
});

test('never retries, and logs the failing path without the key', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  let retry: number | undefined;
  const tmdb = createTmdb({ apiKey: 'SECRET' }, (_url, options) => {
    retry = options.retry;
    return Promise.reject(Object.assign(new Error('SECRET'), { statusCode: 429 }));
  });

  await assert.rejects(tmdb.genres('tv'));

  assert.equal(retry, 0);
  assert.deepEqual(log.mock.calls[0].arguments, ['TMDB /genre/tv/list failed with 429']);
});
