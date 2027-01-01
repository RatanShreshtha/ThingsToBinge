// Stands in for api.themoviedb.org so the e2e tests need no key and no network.
import http from 'node:http';

const genres = [
  { id: 878, name: 'Science Fiction' },
  { id: 10765, name: 'Sci-Fi & Fantasy' }
];

const shared = {
  overview: 'Time loops.',
  credits: { cast: [{ name: 'Louis Hofmann', gender: 2 }], crew: [] },
  'watch/providers': {
    results: {
      IN: { flatrate: [{ provider_id: 8, provider_name: 'Netflix', logo_path: null }] },
      DE: { flatrate: [{ provider_id: 30, provider_name: 'WOW', logo_path: null }] }
    }
  }
};

const titles = {
  '/tv/42': { ...shared, id: 42, name: 'Dark', original_name: 'Dark', first_air_date: '2017-12-01' },
  '/movie/603': {
    ...shared,
    id: 603,
    title: 'The Matrix',
    original_title: 'The Matrix',
    release_date: '1999-03-31',
    budget: 63000000
  }
};

http
  .createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const send = (body, status = 200) => {
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(body));
    };

    if (pathname.startsWith('/genre/')) return send({ genres });
    if (pathname === '/discover/tv') return send({ total_pages: 2, results: [{ id: 42 }] });
    if (pathname === '/discover/movie') return send({ total_pages: 2, results: [{ id: 603 }] });
    if (titles[pathname]) return send(titles[pathname]);

    send({ status_message: 'Not found' }, 404);
  })
  .listen(4567);
