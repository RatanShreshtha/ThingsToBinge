# ThingsToBinge

Suggests a random movie or TV show to binge on, by genre. Built with Nuxt 3; data from TMDB, watch providers from JustWatch.

## Setup

Needs Node 22.18 or newer.

```bash
npm install
```

Create a `.env` file with a [TMDB API key](https://www.themoviedb.org/settings/api):

```
TMDB_API_KEY=your-key
TMDB_API_BASE_URL=https://api.themoviedb.org/3
```

```bash
npm run dev
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npx playwright install firefox   # once
npm run test:e2e                 # needs no API key
```
