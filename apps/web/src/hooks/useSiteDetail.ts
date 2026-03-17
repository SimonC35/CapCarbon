import { useState, useEffect, useCallback } from 'react';
import type { SiteDto, CalculationResultDto } from '@carbonsite/types';
import { apiClient, ApiError } from '../lib/api-client.ts';

interface UseSiteDetailState {
  site: SiteDto | null;
  latestCalculation: CalculationResultDto | null;
  history: CalculationResultDto[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useSiteDetail(id: string): UseSiteDetailState {
  const [site, setSite] = useState<SiteDto | null>(null);
  const [latestCalculation, setLatestCalculation] = useState<CalculationResultDto | null>(null);
  const [history, setHistory] = useState<CalculationResultDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => setTrigger((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    apiClient.sites
      .getById(id)
      .then((data) => {
        if (!cancelled) {
          setSite(data.site);
          setLatestCalculation(data.latestCalculation);
          setHistory(data.history);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Erreur lors du chargement du site.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [id, trigger]);

  return { site, latestCalculation, history, isLoading, error, refetch };
}
