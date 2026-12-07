import { afterEach, describe, expect, it, vi } from 'vitest';
import { filterCatalogItems } from './useCatalog';
import { resolveLocalMediaUrl, tmdbSeriesRepository } from '../data/tmdbSeriesRepository';
import type { CatalogItem } from '../domain/catalog';

afterEach(() => {
  vi.unstubAllGlobals();
});

const items: CatalogItem[] = [
  {
    id: 'one',
    title: 'Ocean Story',
    category: 'Documentary',
    year: 2024,
    durationMinutes: 20,
    rating: 'G',
    description: 'Life beneath the surface.',
    mediaType: 'movie',
    posterUrl: null,
    posterGradient: 'linear-gradient(#000, #fff)',
  },
  {
    id: 'two',
    title: 'Night Road',
    category: 'Drama',
    year: 2023,
    durationMinutes: 40,
    rating: 'PG',
    description: 'A journey through the city.',
    mediaType: 'movie',
    posterUrl: null,
    posterGradient: 'linear-gradient(#000, #fff)',
  },
];

describe('filterCatalogItems', () => {
  it('matches title and description text without case sensitivity', () => {
    expect(filterCatalogItems(items, 'OCEAN', 'All').map((item) => item.id)).toEqual(['one']);
    expect(filterCatalogItems(items, 'city', 'All').map((item) => item.id)).toEqual(['two']);
  });

  it('combines category and text filters', () => {
    expect(filterCatalogItems(items, 'road', 'Documentary')).toEqual([]);
    expect(filterCatalogItems(items, 'night', 'Drama').map((item) => item.id)).toEqual(['two']);
  });

  it('returns all items for an empty query and All category', () => {
    expect(filterCatalogItems(items, '   ', 'All')).toHaveLength(2);
  });

  it('creates local episode URLs using two-digit season and episode folders', () => {
    expect(resolveLocalMediaUrl('http://localhost:8787/media/', 'vikings', 1, 4))
      .toBe('http://localhost:8787/media/vikings/season-01/episode-04.mp4');
  });

  it('rejects non-local playback endpoints', () => {
    expect(() => resolveLocalMediaUrl('https://media.example.com/', 'vikings'))
      .toThrow('restricted to an HTTP server on localhost');
  });

  it('fetches each Vikings season and returns all sorted episode details', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.includes('/season/1')) {
        return Response.json({
          id: 11,
          season_number: 1,
          name: 'Season 1',
          overview: 'Season one.',
          poster_path: null,
          episodes: [
            { id: 102, episode_number: 2, name: 'Episode 2', overview: 'Second.', still_path: null },
            { id: 101, episode_number: 1, name: 'Episode 1', overview: 'First.', still_path: null },
          ],
        });
      }
      if (url.includes('/season/2')) {
        return Response.json({
          id: 12,
          season_number: 2,
          name: 'Season 2',
          overview: 'Season two.',
          poster_path: null,
          episodes: [
            { id: 201, episode_number: 1, name: 'Episode 1', overview: 'Season two opener.', still_path: null },
          ],
        });
      }
      return Response.json({
        id: 44217,
        name: 'Vikings',
        overview: 'The series overview.',
        first_air_date: '2013-03-03',
        poster_path: '/poster.jpg',
        backdrop_path: '/backdrop.jpg',
        seasons: [
          { id: 11, season_number: 1, name: 'Season 1', overview: '', poster_path: null },
          { id: 12, season_number: 2, name: 'Season 2', overview: '', poster_path: null },
        ],
      });
    });

    const series = await tmdbSeriesRepository.getVikings();

    expect(calls).toHaveLength(3);
    expect(series.name).toBe('Vikings');
    expect(series.firstAirYear).toBe(2013);
    expect(series.seasons.map((season) => season.seasonNumber)).toEqual([1, 2]);
    expect(series.seasons[0].episodes.map((episode) => episode.episodeNumber)).toEqual([1, 2]);
    expect(series.seasons[0].episodes[0].overview).toBe('First.');
    expect(series.posterUrl).toContain('/w500/poster.jpg');
    expect(series.backdropUrl).toContain('/w780/backdrop.jpg');
  });
});
