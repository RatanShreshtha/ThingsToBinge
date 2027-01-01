import type { H3Event } from 'h3';

// Lets Netlify's CDN answer repeat requests for an hour, without calling TMDB. Browsers always revalidate.
export const cacheOnCdn = (event: H3Event) =>
  setResponseHeaders(event, {
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=3600, stale-while-revalidate=86400',
    'Netlify-Vary': 'query=region|language'
  });
