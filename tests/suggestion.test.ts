import { test } from 'node:test';
import assert from 'node:assert/strict';

import { pickSuggestion } from '../server/utils/suggestion.ts';

type Query = Record<string, any>;

const request = { type: 'movie' as const, genre: 'Horror', region: 'DE', language: 'de' };

const fake = (respond: (query: Query) => { total_pages: number; results: { id: number }[] }) => {
  const queries: Query[] = [];

  return {
    queries,
    genres: () => Promise.resolve([{ id: 27, name: 'Horror' }]),
    discover: (_type: unknown, query: Query) => {
      queries.push(query);
      return Promise.resolve(respond(query));
    }
  };
};

test('keeps the strict quality bar when there are enough results', async () => {
  const tmdb = fake(() => ({ total_pages: 5, results: [{ id: 1 }] }));

  await pickSuggestion(tmdb, request, () => 0);

  assert.deepEqual(tmdb.queries, [
    { region: 'DE', language: 'de', with_genres: 27, 'vote_count.gte': 1000, 'vote_average.gte': 6.5 }
  ]);
});

test('picks from the random page it fetched', async () => {
  const tmdb = fake((query) => ({
    total_pages: 4,
    results: query.page ? [{ id: 30 }, { id: 31 }] : [{ id: 10 }]
  }));

  assert.equal(await pickSuggestion(tmdb, request, () => 0.5), 31);
  assert.equal(tmdb.queries.at(-1)?.page, 3);
});

test('reaches the first and last result', async () => {
  const results = [{ id: 1 }, { id: 2 }, { id: 3 }];
  const tmdb = fake(() => ({ total_pages: 2, results }));

  assert.equal(await pickSuggestion(tmdb, request, () => 0), 1);
  assert.equal(await pickSuggestion(tmdb, request, () => 0.9999), 3);
});

test('an unknown genre never reaches discover', async () => {
  const tmdb = fake(() => ({ total_pages: 1, results: [] }));

  await assert.rejects(pickSuggestion(tmdb, { ...request, genre: 'horror' }), { message: 'Unknown genre' });
  assert.equal(tmdb.queries.length, 0);
});
