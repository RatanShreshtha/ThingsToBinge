import { isMediaType } from '~~/utils/catalog';

export default defineEventHandler((event) => {
  const { type } = event.context.params!;

  if (!isMediaType(type)) {
    throw createError({ statusCode: 404 });
  }

  return useTmdb().genres(type);
});
