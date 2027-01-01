// Turns a TMDB movie or TV response into one display-ready Content.
import type { Content, MediaType } from '../../types/portal';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const image = (size: string, path?: string | null) => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);

const names = (items: any[] = [], key = 'name') => [...new Set(items.map((item) => item[key]))].join(', ');

const money = (amount?: number) => (amount ? `$${amount.toLocaleString('en-US')}` : '');

const date = (iso?: string) => {
  const [year, month, day] = (iso || '').split('-');

  return day ? `${day} ${MONTHS[Number(month) - 1]}, ${year}` : '';
};

export const toContent = (type: MediaType, details: any, region: string): Content => {
  const movie = type === 'movie';
  const title: string = movie ? details.title : details.name;
  const originalTitle: string = movie ? details.original_title : details.original_name;
  const runtime: number | undefined = movie ? details.runtime : details.episode_run_time?.[0];
  const cast: any[] = details.credits?.cast ?? [];
  const crew: any[] = details.credits?.crew ?? [];
  const providers = details['watch/providers']?.results?.[region] ?? {};

  return {
    id: details.id,
    title,
    originalTitle: originalTitle === title ? '' : originalTitle,
    tagline: details.tagline || '',
    overview: details.overview || '',
    posterUrl: image('w500', details.poster_path),
    genres: names(details.genres),
    spokenLanguages: names(details.spoken_languages, 'english_name'),
    actors: names(cast.filter((person) => person.gender === 2)),
    actresses: names(cast.filter((person) => person.gender === 1)),
    // TV credits often lack a writing job for the show's writers, so also count what they are known for.
    writers: names(
      crew.filter((person) => person.department === 'Writing' || (!movie && person.known_for_department === 'Writing'))
    ),
    directors: names(crew.filter((person) => person.job === 'Director')),
    productionCompanies: (details.production_companies ?? [])
      .map((company: any) => (company.origin_country ? `${company.name} (${company.origin_country})` : company.name))
      .join(', '),
    runtime: runtime ? `${runtime} min` : '',
    rating: Math.round((details.vote_average ?? 0) * 10) / 10,
    voteCount: details.vote_count ?? 0,
    budget: money(details.budget),
    revenue: money(details.revenue),
    releaseDate: date(movie ? details.release_date : details.first_air_date),
    watchProviders: ['flatrate', 'rent', 'buy']
      .filter((kind) => providers[kind]?.length)
      .map((kind) => ({
        kind,
        providers: providers[kind].map((provider: any) => ({
          id: provider.provider_id,
          name: provider.provider_name,
          logoUrl: image('w200', provider.logo_path)
        }))
      }))
  };
};
