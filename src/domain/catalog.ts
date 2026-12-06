export type CatalogItem = {
  id: string;
  title: string;
  category: string;
  year: number;
  durationMinutes: number;
  rating: string;
  description: string;
  streamUrl: string | null;
  posterGradient: string;
  featured?: boolean;
};
