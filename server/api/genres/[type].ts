import { isMediaType } from '~~/utils/catalog';

export default defineEventHandler(async (event) => {
  const { type } = event.context.params!;

  if (!isMediaType(type)) {
    throw createError({ statusCode: 404 });
  }

  const genres = await useTmdb().genres(type);
  cacheOnCdn(event);

  return genres;
});
