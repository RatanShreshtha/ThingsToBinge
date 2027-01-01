import { isMediaType } from '~~/utils/catalog';

export default defineEventHandler((event) => {
  const { genre, type } = event.context.params!;

  if (!isMediaType(type)) {
    throw createError({ statusCode: 404 });
  }

  const { region = 'IN', language = 'en-IN' } = getQuery(event);

  return pickSuggestion(useTmdb(), {
    type,
    // Router params arrive URL-encoded, e.g. "Science%20Fiction".
    genre: decodeURIComponent(genre),
    region: String(region),
    language: String(language)
  });
});
