export type CatalogMediaType = 'movie' | 'series';

export type CatalogItem = {
  id: string;
  title: string;
  category: string;
  year: number;
  durationMinutes: number | null;
  rating: string;
  description: string;
  mediaType: CatalogMediaType;
  posterUrl: string | null;
  posterGradient: string;
  featured?: boolean;
};

export type SeriesEpisode = {
  id: number;
  episodeNumber: number;
  name: string;
  overview: string;
  stillUrl: string | null;
  airDate: string | null;
  runtimeMinutes: number | null;
};

export type SeriesSeason = {
  id: number;
  seasonNumber: number;
  name: string;
  overview: string;
  posterUrl: string | null;
  episodes: SeriesEpisode[];
};

export type SeriesDetails = {
  id: number;
  name: string;
  overview: string;
  firstAirYear: number | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  seasons: SeriesSeason[];
};
