import { Quote } from '../types';

/**
 * Aplica un precio en vivo a una cotización, recalculando el cambio y el % respecto
 * al cierre anterior. Lógica pura (sin dependencias de RN) para poder testearla.
 */
export function applyLivePrice(quote: Quote, livePrice: number): Quote {
  const change = livePrice - quote.previousClose;
  const percentChange =
    quote.previousClose > 0
      ? (change / quote.previousClose) * 100
      : quote.percentChange;
  return { ...quote, current: livePrice, change, percentChange };
}
