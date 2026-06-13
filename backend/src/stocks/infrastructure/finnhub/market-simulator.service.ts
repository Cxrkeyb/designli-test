import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MarketDataProviderPort } from '../../domain/ports/market-data.provider.port';
import { MarketStreamService } from '../../domain/services/market-stream.service';
import { PriceTick } from '../../domain/entities/price-tick.entity';

/**
 * Generador de precios simulados para DEMO (DEMO_SIMULATE=true).
 *
 * Parte de los precios reales de Finnhub y les aplica un pequeño random walk cada
 * pocos segundos, de modo que la app se vea "viva" (lista, sparklines, heatmap,
 * gráfico) y las alertas se disparen aunque el mercado esté cerrado.
 * Con DEMO_SIMULATE=false no hace nada y se usan los datos reales.
 */
@Injectable()
export class MarketSimulatorService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MarketSimulatorService.name);
  private timer?: NodeJS.Timeout;
  private readonly enabled: boolean;
  private readonly intervalMs: number;
  private readonly symbols: string[];
  private readonly prices = new Map<string, number>();

  constructor(
    private readonly configService: ConfigService,
    private readonly marketData: MarketDataProviderPort,
    private readonly marketStream: MarketStreamService,
  ) {
    const flag = this.configService.get<unknown>('DEMO_SIMULATE');
    this.enabled = flag === true || flag === 'true';
    this.intervalMs = this.configService.get<number>('DEMO_INTERVAL_MS', 1500);
    this.symbols = this.configService
      .get<string>('FINNHUB_SYMBOLS', '')
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) return;
    this.logger.warn(
      'MODO SIMULACIÓN activo (DEMO_SIMULATE=true): precios simulados para la demo.',
    );

    // Semilla con los precios reales actuales.
    for (const symbol of this.symbols) {
      try {
        const quote = await this.marketData.getQuote(symbol);
        this.prices.set(symbol, quote.current > 0 ? quote.current : 100);
      } catch {
        this.prices.set(symbol, 100);
      }
    }

    this.tick();
    this.timer = setInterval(() => this.tick(), this.intervalMs);
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private tick(): void {
    for (const symbol of this.symbols) {
      const prev = this.prices.get(symbol) ?? 100;
      const drift = (Math.random() - 0.5) * 0.004; // ±0.2%
      const next = Math.max(1, prev * (1 + drift));
      this.prices.set(symbol, next);

      const tick = new PriceTick();
      tick.symbol = symbol;
      tick.price = Number(next.toFixed(2));
      tick.timestamp = Date.now();
      this.marketStream.publish(tick);
    }
  }
}
