import { test } from 'node:test';
import assert from 'node:assert/strict';

import { toContent } from '../server/utils/content.ts';

const movie = {
  id: 603,
  title: 'The Matrix',
  original_title: 'The Matrix',
  release_date: '1999-03-31',
  runtime: 136,
  vote_average: 8.25,
  vote_count: 24000,
  budget: 63000000,
  revenue: 463517383,
  genres: [{ name: 'Action' }, { name: 'Science Fiction' }],
  spoken_languages: [{ english_name: 'English', name: 'English' }],
  production_companies: [{ name: 'Village Roadshow', origin_country: 'US' }, { name: 'Silver' }],
  credits: {
    cast: [
      { name: 'Keanu', gender: 2 },
      { name: 'Carrie-Anne', gender: 1 },
      { name: 'Unlisted', gender: 0 }
    ],
    crew: [
      { name: 'Lana', department: 'Writing' },
      { name: 'Lana', department: 'Writing' },
      { name: 'Lana', department: 'Directing', job: 'Director' },
      { name: 'Assistant', department: 'Directing', job: 'Assistant Director' }
    ]
  },
  'watch/providers': {
    results: {
      IN: {
        buy: [{ provider_id: 2, provider_name: 'Apple TV', logo_path: '/a.jpg' }],
        flatrate: [{ provider_id: 8, provider_name: 'Netflix', logo_path: null }],
        rent: []
      }
    }
  }
};

test('builds a display-ready movie', () => {
  const content = toContent('movie', movie, 'IN');

  assert.equal(content.title, 'The Matrix');
  assert.equal(content.releaseDate, '31 March, 1999');
  assert.equal(content.runtime, '136 min');
  assert.equal(content.rating, 8.3);
  assert.equal(content.voteCount, 24000);
  assert.equal(content.budget, '$63,000,000');
  assert.equal(content.revenue, '$463,517,383');
  assert.equal(content.genres, 'Action, Science Fiction');
  assert.equal(content.spokenLanguages, 'English');
  assert.equal(content.productionCompanies, 'Village Roadshow (US), Silver');
});

test('splits cast by gender and lists each crew name once', () => {
  const content = toContent('movie', movie, 'IN');

  assert.equal(content.actors, 'Keanu');
  assert.equal(content.actresses, 'Carrie-Anne');
  assert.equal(content.writers, 'Lana');
  assert.equal(content.directors, 'Lana');
});

test('watch providers are ordered, and empty kinds are dropped', () => {
  assert.deepEqual(toContent('movie', movie, 'IN').watchProviders, [
    { kind: 'flatrate', providers: [{ id: 8, name: 'Netflix', logoUrl: null }] },
    {
      kind: 'buy',
      providers: [{ id: 2, name: 'Apple TV', logoUrl: 'https://image.tmdb.org/t/p/w200/a.jpg' }]
    }
  ]);
});

test('a region without providers gets none', () => {
  assert.deepEqual(toContent('movie', movie, 'DE').watchProviders, []);
});

test('survives a response with only an id', () => {
  const content = toContent('tv', { id: 1 }, 'IN');

  assert.equal(content.id, 1);
  assert.equal(content.genres, '');
  assert.equal(content.runtime, '');
  assert.equal(content.rating, 0);
  assert.equal(content.voteCount, 0);
});

test('TV also lists people known for writing; movies only list this title’s writing jobs', () => {
  const credits = { crew: [{ name: 'Cheo', department: 'Production', known_for_department: 'Writing' }] };

  assert.equal(toContent('tv', { id: 1, credits }, 'IN').writers, 'Cheo');
  assert.equal(toContent('movie', { id: 1, credits }, 'IN').writers, '');
});
