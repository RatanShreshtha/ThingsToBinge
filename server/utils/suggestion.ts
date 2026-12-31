// Picks a random title id for a genre, relaxing the quality bar when there are too few.
import { findGenre } from '../../utils/catalog.ts';
import type { MediaType } from '../../types/portal';
import type { Tmdb } from './tmdb';

const STRICT = { 'vote_count.gte': 1000, 'vote_average.gte': 6.5 };
const RELAXED = { 'vote_count.gte': 10, 'vote_average.gte': 4.5 };
// TMDB rejects discover pages above this.
const MAX_PAGE = 500;

const notFound = (message: string) => Object.assign(new Error(message), { statusCode: 404 });

export const pickSuggestion = async (
  tmdb: Pick<Tmdb, 'genres' | 'discover'>,
  request: { type: MediaType; genre: string; region: string; language: string },
  random: () => number = Math.random
): Promise<number> => {
  const { type, region, language } = request;
  const genre = findGenre(await tmdb.genres(type), request.genre);

  if (!genre) {
    throw notFound('Unknown genre');
  }

  const base = { region, language, with_genres: genre.id };
  let query = { ...base, ...STRICT };
  let first = await tmdb.discover(type, query);

  if (first.total_pages < 2) {
    query = { ...base, ...RELAXED };
    first = await tmdb.discover(type, query);
  }

  const page = 1 + Math.floor(random() * Math.min(first.total_pages, MAX_PAGE));
  const { results } = page > 1 ? await tmdb.discover(type, { ...query, page }) : first;

  if (!results.length) {
    throw notFound('No suggestion found');
  }

  return results[Math.floor(random() * results.length)].id;
};
