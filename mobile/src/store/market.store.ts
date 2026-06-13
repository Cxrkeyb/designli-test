import { create } from 'zustand';
import type { Socket } from 'socket.io-client';
import { connectStocks } from '../services/socket';
import { PricePoint, Quote } from '../types';

const SPARK_POINTS = 24;
const HISTORY_POINTS = 60;
const FLUSH_MS = 700;

interface MarketState {
  prices: Record<string, number>;
  sparks: Record<string, number[]>;
  live: Record<string, PricePoint[]>;
  connect: () => void;
  disconnect: () => void;
  seed: (quotes: Quote[]) => void;
}

// Estado del socket fuera de React: una sola conexión + buffer de ticks.
let socket: Socket | null = null;
let flushTimer: ReturnType<typeof setInterval> | null = null;
let buffer: Record<string, { price: number; ts: number }> = {};

/**
 * Estado de mercado en vivo centralizado: UNA sola conexión Socket.IO para toda la
 * app y actualizaciones agrupadas cada FLUSH_MS (en vez de un re-render por tick y
 * un socket por hook). Esto evita el lag/acumulación con el tiempo.
 */
export const useMarketStore = create<MarketState>((set) => ({
  prices: {},
  sparks: {},
  live: {},

  connect: () => {
    if (socket) return;
    buffer = {};
    socket = connectStocks((tick) => {
      buffer[tick.symbol] = { price: tick.price, ts: tick.timestamp };
    });

    flushTimer = setInterval(() => {
      const symbols = Object.keys(buffer);
      if (symbols.length === 0) return;
      const pending = buffer;
      buffer = {};

      set((state) => {
        const prices = { ...state.prices };
        const sparks = { ...state.sparks };
        const live = { ...state.live };
        for (const sym of symbols) {
          const { price, ts } = pending[sym];
          prices[sym] = price;

          const s = [...(sparks[sym] ?? []), price];
          if (s.length > SPARK_POINTS) s.shift();
          sparks[sym] = s;

          const l = [...(live[sym] ?? []), { timestamp: ts, price }];
          if (l.length > HISTORY_POINTS) l.shift();
          live[sym] = l;
        }
        return { prices, sparks, live };
      });
    }, FLUSH_MS);
  },

  disconnect: () => {
    if (flushTimer) clearInterval(flushTimer);
    flushTimer = null;
    socket?.disconnect();
    socket = null;
    buffer = {};
  },

  // Semilla de las sparklines con cierre anterior / apertura / precio actual.
  seed: (quotes) =>
    set((state) => {
      const sparks = { ...state.sparks };
      for (const q of quotes) {
        if (!sparks[q.symbol] || sparks[q.symbol].length === 0) {
          sparks[q.symbol] = [q.previousClose, q.open, q.current].filter(
            (n) => n > 0,
          );
        }
      }
      return { sparks };
    }),
}));
