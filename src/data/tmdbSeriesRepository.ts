import type { SeriesDetails, SeriesEpisode, SeriesSeason } from '../domain/catalog';

const VIKINGS_TMDB_ID = 44217;
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

type TmdbSeriesResponse = {
  id: number;
  name: string;
  overview: string;
  first_air_date?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  seasons: Array<{
    id: number;
    season_number: number;
    name: string;
    overview: string;
    poster_path: string | null;
  }>;
};

type TmdbSeasonResponse = {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path: string | null;
  episodes: Array<{
    id: number;
    episode_number: number;
    name: string;
    overview: string;
    still_path: string | null;
    air_date?: string;
    runtime?: number | null;
  }>;
};

function imageUrl(path: string | null, size: 'w500' | 'w780' = 'w500'): string | null {
  return path ? `${TMDB_IMAGE_BASE_URL}/${size}${path}` : null;
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/tmdb${path}`, { signal });
  if (!response.ok) {
    let message = `TMDB request failed (${response.status}).`;
    try {
      const body = await response.json() as { error?: string; status_message?: string };
      message = body.error ?? body.status_message ?? message;
    } catch {
      // Keep the HTTP status message if the proxy response is not JSON.
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

function mapEpisode(episode: TmdbSeasonResponse['episodes'][number]): SeriesEpisode {
  return {
    id: episode.id,
    episodeNumber: episode.episode_number,
    name: episode.name,
    overview: episode.overview || 'No episode description is available.',
    stillUrl: imageUrl(episode.still_path),
    airDate: episode.air_date || null,
    runtimeMinutes: episode.runtime ?? null,
  };
}

export interface SeriesRepository {
  getVikings(signal?: AbortSignal): Promise<SeriesDetails>;
}

export const tmdbSeriesRepository: SeriesRepository = {
  async getVikings(signal) {
    const show = await getJson<TmdbSeriesResponse>(`/tv/${VIKINGS_TMDB_ID}?language=en-US`, signal);
    if (
      !Number.isInteger(show.id) ||
      typeof show.name !== 'string' ||
      !Array.isArray(show.seasons)
    ) {
      throw new Error('TMDB returned invalid series metadata for Vikings.');
    }

    const seasons = await Promise.all(
      show.seasons.map(async (season): Promise<SeriesSeason> => {
        if (!Number.isInteger(season.season_number) || season.season_number < 0) {
          throw new Error('TMDB returned an invalid Vikings season number.');
        }
        const detail = await getJson<TmdbSeasonResponse>(
          `/tv/${VIKINGS_TMDB_ID}/season/${season.season_number}?language=en-US`,
          signal,
        );
        if (!Array.isArray(detail.episodes)) {
          throw new Error(`TMDB returned invalid episode metadata for season ${season.season_number}.`);
        }
        return {
          id: detail.id,
          seasonNumber: detail.season_number,
          name: detail.name || season.name,
          overview: detail.overview || season.overview || 'No season description is available.',
          posterUrl: imageUrl(detail.poster_path ?? season.poster_path),
          episodes: detail.episodes.map(mapEpisode).sort((a, b) => a.episodeNumber - b.episodeNumber),
        };
      }),
    );

    return {
      id: show.id,
      name: show.name,
      overview: show.overview || 'No series description is available.',
      firstAirYear: show.first_air_date ? Number(show.first_air_date.slice(0, 4)) : null,
      posterUrl: imageUrl(show.poster_path),
      backdropUrl: imageUrl(show.backdrop_path, 'w780'),
      seasons: seasons.sort((a, b) => a.seasonNumber - b.seasonNumber),
    };
  },
};

export function resolveLocalMediaUrl(
  baseUrl: string,
  mediaId: string,
  seasonNumber?: number,
  episodeNumber?: number,
): string {
  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    throw new Error('Set VITE_LOCAL_MEDIA_BASE_URL to a valid localhost media URL.');
  }

  if (
    base.protocol !== 'http:' ||
    !['localhost', '127.0.0.1'].includes(base.hostname) ||
    base.username !== '' ||
    base.password !== ''
  ) {
    throw new Error('Local playback is restricted to an HTTP server on localhost or 127.0.0.1.');
  }

  if (base.search || base.hash) {
    throw new Error('VITE_LOCAL_MEDIA_BASE_URL cannot contain a query string or fragment.');
  }

  if ((seasonNumber === undefined) !== (episodeNumber === undefined)) {
    throw new Error('Both season and episode numbers are required for an episode URL.');
  }
  if (
    seasonNumber !== undefined &&
    (!Number.isInteger(seasonNumber) || seasonNumber < 0 ||
      !Number.isInteger(episodeNumber) || (episodeNumber ?? 0) < 1)
  ) {
    throw new Error('Season and episode numbers must be valid non-negative and positive integers.');
  }

  const path = seasonNumber !== undefined && episodeNumber !== undefined
    ? `vikings/season-${String(seasonNumber).padStart(2, '0')}/episode-${String(episodeNumber).padStart(2, '0')}.mp4`
    : `${encodeURIComponent(mediaId)}.mp4`;
  base.pathname = `${base.pathname.replace(/\/+$/, '')}/`;
  return new URL(path, base).toString();
}
