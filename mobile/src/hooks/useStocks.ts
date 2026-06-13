import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchStocks } from '../api/stocks.api';
import { useMarketStore } from '../store/market.store';
import { applyLivePrice } from '../utils/quote';
import { Quote } from '../types';

/**
 * Lista de acciones: snapshot REST + overlay de precios en vivo desde el market store
 * (socket único compartido + flush agrupado). No abre sockets propios.
 */
export function useStocks() {
  const query = useQuery({ queryKey: ['stocks'], queryFn: fetchStocks });
  const connect = useMarketStore((s) => s.connect);
  const seed = useMarketStore((s) => s.seed);
  const prices = useMarketStore((s) => s.prices);
  const sparks = useMarketStore((s) => s.sparks);

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (query.data) seed(query.data);
  }, [query.data, seed]);

  const quotes: Quote[] = (query.data ?? []).map((q: Quote) =>
    prices[q.symbol] !== undefined ? applyLivePrice(q, prices[q.symbol]) : q,
  );

  return {
    quotes,
    sparks,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
