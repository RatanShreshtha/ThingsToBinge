export type MediaType = 'movie' | 'tv';

export type Genre = {
  id: number;
  name: string;
};

// Display-ready: empty string or null means "unknown", and the UI hides it.
export type Content = {
  id: number;
  title: string;
  originalTitle: string;
  tagline: string;
  overview: string;
  posterUrl: string | null;
  genres: string;
  spokenLanguages: string;
  actors: string;
  actresses: string;
  writers: string;
  directors: string;
  productionCompanies: string;
  runtime: string;
  rating: number;
  voteCount: number;
  budget: string;
  revenue: string;
  releaseDate: string;
  watchProviders: { kind: string; providers: { id: number; name: string; logoUrl: string | null }[] }[];
};
