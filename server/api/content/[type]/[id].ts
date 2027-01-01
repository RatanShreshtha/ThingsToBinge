import { isMediaType } from '~~/utils/catalog';

export default defineEventHandler(async (event) => {
  const { id, type } = event.context.params!;

  if (!isMediaType(type) || !/^\d+$/.test(id)) {
    throw createError({ statusCode: 404 });
  }

  const { region, language } = parseLocale(getQuery(event));
  const details = await useTmdb().details(type, id, language);
  cacheOnCdn(event);

  return toContent(type, details, region);
});
