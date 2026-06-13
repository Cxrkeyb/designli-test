import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchProfiles } from '../api/stocks.api';
import { StockProfile } from '../types';

/**
 * Perfiles (logo, nombre, capitalización) por símbolo. Cacheados (no cambian).
 * El map se memoiza para no romper la memoización de los componentes que lo reciben.
 */
export function useProfiles(): Record<string, StockProfile> {
  const query = useQuery({
    queryKey: ['profiles'],
    queryFn: fetchProfiles,
    staleTime: Infinity,
  });
  return useMemo(() => {
    const map: Record<string, StockProfile> = {};
    for (const p of query.data ?? []) {
      map[p.symbol] = p;
    }
    return map;
  }, [query.data]);
}
