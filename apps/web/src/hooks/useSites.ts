import { useState, useEffect, useCallback } from 'react';
import type { SiteListItemDto } from '@carbonsite/types';
import { apiClient, ApiError } from '../lib/api-client.ts';

interface UseSitesState {
  sites: SiteListItemDto[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useSites(): UseSitesState {
  const [sites, setSites] = useState<SiteListItemDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => setTrigger((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    apiClient.sites
      .list()
      .then((data) => {
        if (!cancelled) setSites(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Erreur lors du chargement des sites.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [trigger]);

  return { sites, isLoading, error, refetch };
}
