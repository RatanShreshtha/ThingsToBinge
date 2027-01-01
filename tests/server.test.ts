import { test } from 'node:test';
import assert from 'node:assert/strict';

import { toContent } from '../server/utils/content.ts';
import { pickSuggestion } from '../server/utils/suggestion.ts';
import { createTmdb } from '../server/utils/tmdb.ts';

test('TV content uses TV fields', () => {
  const content = toContent(
    'tv',
    {
      id: 1,
      name: 'Dark',
      original_name: 'Dark',
      first_air_date: '2017-12-01',
      episode_run_time: [60],
      poster_path: '/p.jpg',
      credits: {
        crew: [
          { name: 'Jantje', department: 'Writing', known_for_department: 'Production' },
          { name: 'Baran', department: 'Directing', known_for_department: 'Writing', job: 'Director' }
        ]
      }
    },
    'IN'
  );

  assert.equal(content.title, 'Dark');
  assert.equal(content.originalTitle, '');
  assert.equal(content.releaseDate, '01 December, 2017');
  assert.equal(content.runtime, '60 min');
  assert.equal(content.posterUrl, 'https://image.tmdb.org/t/p/w500/p.jpg');
  assert.equal(content.writers, 'Jantje, Baran');
  assert.equal(content.directors, 'Baran');
});

test('unknown movie values are empty, not $0 or today', () => {
  const content = toContent('movie', { id: 2, title: 'X', original_title: 'Y', budget: 0 }, 'IN');

  assert.deepEqual(
    [content.originalTitle, content.budget, content.releaseDate, content.posterUrl, content.watchProviders],
    ['Y', '', '', null, []]
  );
});

const fakeTmdb = (discover: (query: any) => any) => ({
  genres: () => Promise.resolve([{ id: 27, name: 'Horror' }]),
  discover: (_type: unknown, query: any) => Promise.resolve(discover(query))
});
const request = { type: 'movie' as const, genre: 'Horror', region: 'IN', language: 'en-IN' };

test('relaxes the quality bar and caps the page', async () => {
  const queries: any[] = [];
  const tmdb = fakeTmdb((query) => {
    queries.push(query);
    return { total_pages: query['vote_count.gte'] === 1000 ? 1 : 900, results: [{ id: 7 }] };
  });

  assert.equal(await pickSuggestion(tmdb, request, () => 0.9999), 7);
  assert.equal(queries.at(-1).page, 500);
  assert.equal(queries.at(-1)['vote_count.gte'], 10);
});

test('no results and unknown genre are 404s', async () => {
  const empty = fakeTmdb(() => ({ total_pages: 0, results: [] }));

  await assert.rejects(pickSuggestion(empty, request), { statusCode: 404 });
  await assert.rejects(pickSuggestion(empty, { ...request, genre: 'Nope' }), { statusCode: 404 });
});

test('TMDB errors never carry the API key', async () => {
  const tmdb = createTmdb({ apiKey: 'SECRET' }, (url, { query }) =>
    Promise.reject(new Error(`${url}?api_key=${query.api_key}`))
  );

  await assert.rejects(tmdb.genres('movie'), (error: Error) => !String(error.stack).includes('SECRET'));
});
