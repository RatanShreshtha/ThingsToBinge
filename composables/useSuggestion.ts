import useViewerLocale from './useViewerLocale';

export default async (genre: string, type: string) => {
  const query = await useViewerLocale();

  try {
    return await $fetch<number>(`/api/suggestion/${encodeURIComponent(genre)}/${type}`, { query });
  } catch (error: any) {
    throw createError({ statusCode: error.statusCode, statusMessage: 'Could not find a suggestion', fatal: true });
  }
};
