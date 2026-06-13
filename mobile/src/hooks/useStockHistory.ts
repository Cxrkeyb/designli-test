import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchHistory } from '../api/stocks.api';
import { useMarketStore } from '../store/market.store';
import { PricePoint } from '../types';

const MAX_POINTS = 60;

/**
 * Serie temporal de un símbolo: histórico inicial vía REST + puntos en vivo desde el
 * market store (socket único compartido). No abre sockets propios.
 */
export function useStockHistory(symbol: string) {
  const query = useQuery({
    queryKey: ['history', symbol],
    queryFn: () => fetchHistory(symbol),
  });
  const connect = useMarketStore((s) => s.connect);
  const live = useMarketStore((s) => s.live[symbol]);

  useEffect(() => {
    connect();
  }, [connect]);

  const points: PricePoint[] = useMemo(() => {
    const base = query.data ?? [];
    return [...base, ...(live ?? [])].slice(-MAX_POINTS);
  }, [query.data, live]);

  return { points, isLoading: query.isLoading, isError: query.isError };
}
