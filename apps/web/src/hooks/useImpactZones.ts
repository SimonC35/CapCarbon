import { useState, useEffect } from 'react';
import { apiClient, ApiError } from '../lib/api-client';
import type { ImpactZonesResponseDto } from '@carbonsite/types';

interface UseImpactZonesState {
  data: ImpactZonesResponseDto | null;
  loading: boolean;
  error: string | null;
}

export function useImpactZones(siteId: string | undefined) {
  const [state, setState] = useState<UseImpactZonesState>({
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!siteId) return;

    let cancelled = false;
    setState({ data: null, loading: true, error: null });

    apiClient.sites
      .getImpactZones(siteId)
      .then((result) => {
        if (!cancelled) setState({ data: result, loading: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err instanceof ApiError ? err.message : 'Erreur lors du chargement des zones d\'impact.';
          setState({ data: null, loading: false, error: message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [siteId]);

  return state;
}
