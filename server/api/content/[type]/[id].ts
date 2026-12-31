import { isMediaType } from '~~/utils/catalog';

export default defineEventHandler(async (event) => {
  const { id, type } = event.context.params!;

  if (!isMediaType(type) || !/^\d+$/.test(id)) {
    throw createError({ statusCode: 404 });
  }

  const { region = 'IN', language = 'en-IN' } = getQuery(event);
  const details = await useTmdb().details(type, id, String(language));

  return toContent(type, details, String(region));
});
