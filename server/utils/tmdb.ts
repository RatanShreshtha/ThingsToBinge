// The only module that knows TMDB's URLs, auth and errors.
import type { Genre, MediaType } from '../../types/portal';

type Fetch = (url: string, options: { query: Record<string, unknown>; retry: number }) => Promise<any>;

export const createTmdb = (config: { apiKey: string; baseUrl?: string }, fetch: Fetch) => {
  const baseUrl = config.baseUrl || 'https://api.themoviedb.org/3';

  const get = async (path: string, query: Record<string, unknown> = {}) => {
    try {
      // No retries: retrying a rate-limited request only adds load.
      return await fetch(`${baseUrl}${path}`, { query: { ...query, api_key: config.apiKey }, retry: 0 });
    } catch (error: any) {
      // Never rethrow the original: its message contains the URL, and so the API key.
      const statusCode = error?.statusCode === 404 ? 404 : 502;
      // The path and status carry no key, and tell an expired key (401) from a rate limit (429).
      // eslint-disable-next-line no-console
      console.error(`TMDB ${path} failed with ${error?.statusCode ?? 'no response'}`);
      throw Object.assign(new Error('TMDB request failed'), { statusCode });
    }
  };

  return {
    genres: async (type: MediaType): Promise<Genre[]> => (await get(`/genre/${type}/list`)).genres,
    discover: (type: MediaType, query: Record<string, unknown>) => get(`/discover/${type}`, query),
    details: async (type: MediaType, id: string, language: string) => {
      const query = { append_to_response: 'credits,watch/providers' };
      const localized = await get(`/${type}/${id}`, { ...query, language });

      // Many titles have no translation; fall back to TMDB's default language.
      return localized.overview ? localized : get(`/${type}/${id}`, query);
    }
  };
};

export type Tmdb = ReturnType<typeof createTmdb>;

// Genre lists and discover pages are few and repeat constantly, so keep them for an hour in this server instance.
let cachedFetch: Fetch;

export const useTmdb = () => {
  const { tmdbApiKey, tmdbApiBaseUrl } = useRuntimeConfig();

  cachedFetch ??= defineCachedFunction((url: string, options: Parameters<Fetch>[1]) => $fetch<any>(url, options), {
    name: 'tmdb',
    maxAge: 60 * 60
  });

  return createTmdb({ apiKey: tmdbApiKey, baseUrl: tmdbApiBaseUrl }, (url, options) =>
    /\/(genre|discover)\//.test(url) ? cachedFetch(url, options) : $fetch<any>(url, options)
  );
};
