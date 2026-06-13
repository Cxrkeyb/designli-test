/**
 * Cotización de una acción en un instante dado (snapshot tipo Finnhub /quote).
 */
export class Quote {
  symbol: string;
  current: number; // c
  high: number; // h
  low: number; // l
  open: number; // o
  previousClose: number; // pc
  change: number; // d
  percentChange: number; // dp
  timestamp: number; // epoch ms
}
