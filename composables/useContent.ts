import useViewerLocale from './useViewerLocale';

import type { Content } from '~~/types/portal';

export default async (type: string, id: string | number) => {
  const query = await useViewerLocale();

  try {
    return await $fetch<Content>(`/api/content/${type}/${id}`, { query });
  } catch (error: any) {
    throw createError({ statusCode: error.statusCode, statusMessage: 'Could not load this title', fatal: true });
  }
};
