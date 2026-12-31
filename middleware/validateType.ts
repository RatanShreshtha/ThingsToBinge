import { isMediaType } from '~~/utils/catalog';

export default defineNuxtRouteMiddleware((to) => {
  if (!isMediaType(to.params.type)) {
    return abortNavigation();
  }
});
