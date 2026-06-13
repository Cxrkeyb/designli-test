import { api } from './client';
import { PricePoint, Quote, StockProfile } from '../types';

export async function fetchProfiles(): Promise<StockProfile[]> {
  const { data } = await api.get<StockProfile[]>('/api/stocks/profiles');
  return data;
}

export async function fetchStocks(): Promise<Quote[]> {
  const { data } = await api.get<Quote[]>('/api/stocks');
  return data;
}

export async function fetchQuote(symbol: string): Promise<Quote> {
  const { data } = await api.get<Quote>(`/api/stocks/${symbol}/quote`);
  return data;
}

export async function fetchHistory(symbol: string): Promise<PricePoint[]> {
  const { data } = await api.get<PricePoint[]>(`/api/stocks/${symbol}/history`);
  return data;
}
