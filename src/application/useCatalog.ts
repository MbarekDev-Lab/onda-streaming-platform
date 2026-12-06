import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import type { CatalogItem } from '../domain/catalog';
import type { CatalogRepository } from '../data/catalogRepository';

type CatalogState = {
  items: CatalogItem[];
  isLoading: boolean;
  error: string | null;
};

export function filterCatalogItems(
  items: CatalogItem[],
  query: string,
  selectedCategory: string,
): CatalogItem[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return items.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesQuery =
      normalizedQuery.length === 0 ||
      `${item.title} ${item.category} ${item.description}`
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });
}

export function useCatalog(repository: CatalogRepository) {
  const [state, setState] = useState<CatalogState>({ items: [], isLoading: true, error: null });
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, isLoading: true, error: null }));
    repository.list().then(
      (items) => {
        if (active) setState({ items, isLoading: false, error: null });
      },
      (error: unknown) => {
        if (active) {
          setState({
            items: [],
            isLoading: false,
            error: error instanceof Error ? error.message : 'Unable to load the catalog.',
          });
        }
      },
    );
    return () => { active = false; };
  }, [repository]);

  const categories = useMemo(
    () => ['All', ...new Set(state.items.map((item) => item.category))],
    [state.items],
  );

  const visibleItems = useMemo(() => {
    return filterCatalogItems(state.items, deferredQuery, selectedCategory);
  }, [deferredQuery, selectedCategory, state.items]);

  return { ...state, categories, query, selectedCategory, visibleItems, setQuery, setSelectedCategory };
}
