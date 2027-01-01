import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findGenre, isMediaType } from '../utils/catalog.ts';

test('only movie and tv are media types', () => {
  assert.equal(isMediaType('movie'), true);
  assert.equal(isMediaType('tv'), true);

  for (const value of ['TV', 'person', '', undefined, ['tv']]) {
    assert.equal(isMediaType(value), false);
  }
});

test('finds a genre by its exact name', () => {
  const genres = [{ id: 10765, name: 'Sci-Fi & Fantasy' }];

  assert.equal(findGenre(genres, 'Sci-Fi & Fantasy')?.id, 10765);
  assert.equal(findGenre(genres, 'sci-fi & fantasy'), undefined);
  assert.equal(findGenre([], 'Sci-Fi & Fantasy'), undefined);
});
