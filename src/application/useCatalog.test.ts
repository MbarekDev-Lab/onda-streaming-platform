import { describe, expect, it } from 'vitest';
import { filterCatalogItems } from './useCatalog';
import type { CatalogItem } from '../domain/catalog';

const items: CatalogItem[] = [
  {
    id: 'one',
    title: 'Ocean Story',
    category: 'Documentary',
    year: 2024,
    durationMinutes: 20,
    rating: 'G',
    description: 'Life beneath the surface.',
    streamUrl: null,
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
    streamUrl: null,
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
});
