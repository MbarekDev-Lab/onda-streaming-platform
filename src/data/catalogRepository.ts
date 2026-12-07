import type { CatalogItem } from '../domain/catalog';

export interface CatalogRepository {
  list(): Promise<CatalogItem[]>;
}

export const catalogItems: CatalogItem[] = [
  {
    id: 'big-buck-bunny',
    title: 'Big Buck Bunny',
    category: 'Animation',
    year: 2008,
    durationMinutes: 10,
    rating: 'G',
    description: 'A lighthearted animated short in which a gentle giant stands up to a group of troublesome rodents.',
    mediaType: 'movie',
    posterUrl: null,
    posterGradient: 'linear-gradient(135deg, #735642 0%, #d5a45f 48%, #30261f 100%)',
    featured: true,
  },
  {
    id: 'sintel',
    title: 'Sintel',
    category: 'Fantasy',
    year: 2010,
    durationMinutes: 14,
    rating: 'PG',
    description: 'A solitary warrior searches for a lost dragon in this dramatic fantasy short.',
    mediaType: 'movie',
    posterUrl: null,
    posterGradient: 'linear-gradient(135deg, #1d3c42 0%, #587b77 48%, #d19a62 100%)',
  },
  {
    id: 'elephants-dream',
    title: 'Elephants Dream',
    category: 'Sci-Fi',
    year: 2006,
    durationMinutes: 11,
    rating: 'PG',
    description: 'Two characters journey through a surreal mechanical world that defies their understanding.',
    mediaType: 'movie',
    posterUrl: null,
    posterGradient: 'linear-gradient(135deg, #382d54 0%, #8c6482 52%, #d2a572 100%)',
  },
  {
    id: 'tears-of-steel',
    title: 'Tears of Steel',
    category: 'Sci-Fi',
    year: 2012,
    durationMinutes: 12,
    rating: 'PG-13',
    description: 'A post-apocalyptic team attempts a desperate mission across a divided Amsterdam.',
    mediaType: 'movie',
    posterUrl: null,
    posterGradient: 'linear-gradient(135deg, #172033 0%, #3d5a76 48%, #c07957 100%)',
  },
  {
    id: 'vikings',
    title: 'Vikings',
    category: 'Series',
    year: 2013,
    durationMinutes: null,
    rating: 'TV-MA',
    description: 'A historical drama series. Open to browse metadata and episodes.',
    mediaType: 'series',
    posterUrl: null,
    posterGradient: 'linear-gradient(135deg, #182a31 0%, #52635c 48%, #bd8a55 100%)',
  },
];

function isCatalogItem(value: unknown): value is CatalogItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<CatalogItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.category === 'string' &&
    typeof item.year === 'number' &&
    (typeof item.durationMinutes === 'number' || item.durationMinutes === null) &&
    typeof item.rating === 'string' &&
    typeof item.description === 'string' &&
    (item.mediaType === 'movie' || item.mediaType === 'series') &&
    (typeof item.posterUrl === 'string' || item.posterUrl === null) &&
    typeof item.posterGradient === 'string'
  );
}

export const staticCatalogRepository: CatalogRepository = {
  async list() {
    const snapshot = [...catalogItems];
    if (!snapshot.every(isCatalogItem)) throw new Error('The catalog contains invalid records.');
    return snapshot;
  },
};
