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
    streamUrl: 'https://archive.org/download/BigBuckBunny_328/BigBuckBunny_512kb.mp4',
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
    streamUrl: 'https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4',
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
    streamUrl: 'https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4',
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
    streamUrl: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4',
    posterGradient: 'linear-gradient(135deg, #172033 0%, #3d5a76 48%, #c07957 100%)',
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
    typeof item.description === 'string'
  );
}

export const staticCatalogRepository: CatalogRepository = {
  async list() {
    const snapshot = [...catalogItems];
    if (!snapshot.every(isCatalogItem)) throw new Error('The catalog contains invalid records.');
    return snapshot;
  },
};
