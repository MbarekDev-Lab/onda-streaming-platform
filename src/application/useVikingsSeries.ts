import { useEffect, useState } from 'react';
import type { SeriesDetails } from '../domain/catalog';
import type { SeriesRepository } from '../data/tmdbSeriesRepository';

export function useVikingsSeries(repository: SeriesRepository, enabled: boolean) {
  const [details, setDetails] = useState<SeriesDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    repository.getVikings(controller.signal).then(
      (series) => setDetails(series),
      (cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Unable to load Vikings metadata.');
        }
      },
    ).finally(() => {
      if (!controller.signal.aborted) setIsLoading(false);
    });

    return () => controller.abort();
  }, [enabled, repository]);

  return { details, isLoading, error };
}
