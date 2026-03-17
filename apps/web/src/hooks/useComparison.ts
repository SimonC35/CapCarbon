import { useState, useCallback } from 'react';
import { apiClient, ApiError } from '../lib/api-client';
import type { ComparisonResponseDto } from '@carbonsite/types';

interface UseComparisonState {
  data: ComparisonResponseDto | null;
  loading: boolean;
  error: string | null;
}

export function useComparison() {
  const [state, setState] = useState<UseComparisonState>({
    data: null,
    loading: false,
    error: null,
  });

  const compare = useCallback(async (siteIds: string[]) => {
    setState({ data: null, loading: true, error: null });
    try {
      const result = await apiClient.comparison.compare({ siteIds });
      setState({ data: result, loading: false, error: null });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Erreur lors de la comparaison.';
      setState({ data: null, loading: false, error: message });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return { ...state, compare, reset };
}
