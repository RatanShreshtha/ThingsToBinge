import useGenres from '~~/composables/useGenres';
import { findGenre } from '~~/utils/catalog';

export default defineNuxtRouteMiddleware(async (to) => {
  const genres = await useGenres(to.params.type as string);

  if (!findGenre(genres.value ?? [], to.params.genre)) {
    return abortNavigation();
  }
});
