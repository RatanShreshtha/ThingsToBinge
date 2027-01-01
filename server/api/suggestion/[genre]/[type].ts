import { isMediaType } from '~~/utils/catalog';

export default defineEventHandler((event) => {
  const { genre, type } = event.context.params!;

  if (!isMediaType(type)) {
    throw createError({ statusCode: 404 });
  }

  return pickSuggestion(useTmdb(), { type, genre: decodeParam(genre), ...parseLocale(getQuery(event)) });
});
