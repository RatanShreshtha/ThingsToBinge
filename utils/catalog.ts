// Rules shared by client and server: which media types and genres exist.
import type { Genre, MediaType } from '../types/portal';

export const isMediaType = (value: unknown): value is MediaType => value === 'movie' || value === 'tv';

export const findGenre = (genres: Genre[], name: unknown) => genres.find((genre) => genre.name === name);
