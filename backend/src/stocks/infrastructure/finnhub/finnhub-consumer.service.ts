import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import WebSocket from 'ws';
import { MarketDataProviderPort } from '../../domain/ports/market-data.provider.port';
import { MarketStreamService } from '../../domain/services/market-stream.service';
import { PriceTick } from '../../domain/entities/price-tick.entity';

interface FinnhubTradeMessage {
  type: string;
  data?: Array<{ s: string; p: number; t: number; v: number }>;
}

/**
 * Ingesta de precios en tiempo real desde Finnhub (análogo al MqttConsumer de la
 * arquitectura de referencia):
 *  - WebSocket de trades (granularidad real-time durante el horario de mercado).
 *  - Polling de /quote como respaldo (mantiene vivos lista y gráfico cuando el
 *    mercado está cerrado o el WS no emite — clave para la demo/video).
 *
 * Cada precio se publica en MarketStreamService, del que dependen el gateway y el
 * motor de alertas.
 */
@Injectable()
export class FinnhubConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(FinnhubConsumerService.name);
  private ws?: WebSocket;
  private pollTimer?: NodeJS.Timeout;
  private reconnectTimer?: NodeJS.Timeout;
  private closing = false;

  private readonly apiKey: string;
  private readonly symbols: string[];
  private readonly pollIntervalMs: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly marketData: MarketDataProviderPort,
    private readonly marketStream: MarketStreamService,
  ) {
    this.apiKey = this.configService.getOrThrow<string>('FINNHUB_API_KEY');
    this.symbols = this.configService
      .get<string>('FINNHUB_SYMBOLS', '')
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    this.pollIntervalMs = this.configService.get<number>(
      'FINNHUB_POLL_INTERVAL_MS',
      15000,
    );
  }

  onModuleInit() {
    const sim = this.configService.get<unknown>('DEMO_SIMULATE');
    if (sim === true || sim === 'true') {
      this.logger.log(
        'Finnhub consumer deshabilitado (modo simulación activo)',
      );
      return;
    }
    this.connectWebSocket();
    this.startPolling();
  }

  async onModuleDestroy() {
    this.closing = true;
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    await new Promise<void>((resolve) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.once('close', () => resolve());
        this.ws.close();
      } else {
        resolve();
      }
    });
    this.logger.log('Finnhub consumer detenido');
  }

  private connectWebSocket(): void {
    this.ws = new WebSocket(`wss://ws.finnhub.io?token=${this.apiKey}`);

    this.ws.on('open', () => {
      this.logger.log('Finnhub WebSocket conectado');
      for (const symbol of this.symbols) {
        this.ws?.send(JSON.stringify({ type: 'subscribe', symbol }));
      }
    });

    this.ws.on('message', (raw: WebSocket.RawData) => {
      try {
        const text = Array.isArray(raw)
          ? Buffer.concat(raw).toString('utf8')
          : Buffer.from(raw as ArrayBuffer).toString('utf8');
        const msg = JSON.parse(text) as FinnhubTradeMessage;
        if (msg.type === 'trade' && msg.data) {
          for (const trade of msg.data) {
            this.marketStream.publish(this.toTick(trade.s, trade.p, trade.t));
          }
        }
      } catch (err) {
        this.logger.warn(
          `Mensaje WS no parseable: ${err instanceof Error ? err.message : err}`,
        );
      }
    });

    this.ws.on('error', (err) => {
      this.logger.warn(`Finnhub WebSocket error: ${err.message}`);
    });

    this.ws.on('close', () => {
      if (this.closing) return;
      this.logger.warn('Finnhub WebSocket cerrado; reintentando en 5s');
      this.reconnectTimer = setTimeout(() => this.connectWebSocket(), 5000);
    });
  }

  private startPolling(): void {
    const poll = () => {
      for (const symbol of this.symbols) {
        this.marketData
          .getQuote(symbol)
          .then((quote) => {
            if (quote.current > 0) {
              this.marketStream.publish(
                this.toTick(symbol, quote.current, quote.timestamp),
              );
            }
          })
          .catch((err) =>
            this.logger.warn(
              `Polling ${symbol} falló: ${err instanceof Error ? err.message : err}`,
            ),
          );
      }
    };
    poll();
    this.pollTimer = setInterval(poll, this.pollIntervalMs);
  }

  private toTick(symbol: string, price: number, timestamp: number): PriceTick {
    const tick = new PriceTick();
    tick.symbol = symbol.toUpperCase();
    tick.price = price;
    tick.timestamp = timestamp > 1e12 ? timestamp : timestamp * 1000;
    return tick;
  }
}
