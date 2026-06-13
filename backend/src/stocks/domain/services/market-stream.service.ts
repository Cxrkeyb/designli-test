import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { PriceTick } from '../entities/price-tick.entity';
import { PricePoint } from '../entities/price-point.entity';

const MAX_HISTORY_POINTS = 200;

/**
 * Estado de mercado en memoria + stream de ticks.
 *
 * - Mantiene el último precio conocido por símbolo (para la lista de stocks).
 * - Mantiene una serie temporal acotada por símbolo (para los gráficos), ya que el
 *   endpoint de candles de Finnhub es premium.
 * - Expone un Observable de ticks al que se suscriben el gateway (broadcast) y el
 *   motor de alertas (evaluación), evitando acoplar stocks ↔ alerts.
 */
@Injectable()
export class MarketStreamService {
  private readonly ticks$ = new Subject<PriceTick>();
  private readonly latest = new Map<string, PriceTick>();
  private readonly history = new Map<string, PricePoint[]>();

  publish(tick: PriceTick): void {
    this.latest.set(tick.symbol, tick);

    const points = this.history.get(tick.symbol) ?? [];
    points.push({ timestamp: tick.timestamp, price: tick.price });
    if (points.length > MAX_HISTORY_POINTS) {
      points.shift();
    }
    this.history.set(tick.symbol, points);

    this.ticks$.next(tick);
  }

  get stream$(): Observable<PriceTick> {
    return this.ticks$.asObservable();
  }

  getLatest(symbol: string): PriceTick | null {
    return this.latest.get(symbol) ?? null;
  }

  getHistory(symbol: string): PricePoint[] {
    return this.history.get(symbol) ?? [];
  }
}
