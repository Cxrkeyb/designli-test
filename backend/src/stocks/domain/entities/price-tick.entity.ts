/**
 * Tick de precio en tiempo real (proveniente del WebSocket o del polling de Finnhub).
 */
export class PriceTick {
  symbol: string;
  price: number;
  timestamp: number; // epoch ms
}
