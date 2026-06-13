import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MarketDataProviderPort } from '../ports/market-data.provider.port';
import { MarketStreamService } from './market-stream.service';
import { Quote } from '../entities/quote.entity';
import { PricePoint } from '../entities/price-point.entity';
import { StockProfile } from '../entities/stock-profile.entity';

@Injectable()
export class StockService {
  private readonly symbols: string[];
  private profilesCache: StockProfile[] | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly marketData: MarketDataProviderPort,
    private readonly marketStream: MarketStreamService,
  ) {
    this.symbols = this.configService
      .get<string>('FINNHUB_SYMBOLS', '')
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
  }

  /** Lista de símbolos vigilados por el backend. */
  getSymbols(): string[] {
    return [...this.symbols];
  }

  /** Lista de acciones con su cotización actual (vía Finnhub REST). */
  async getStocks(): Promise<Quote[]> {
    return Promise.all(this.symbols.map((symbol) => this.getQuote(symbol)));
  }

  /** Cotización puntual de un símbolo. */
  getQuote(symbol: string): Promise<Quote> {
    return this.marketData.getQuote(symbol.toUpperCase());
  }

  /** Serie temporal en memoria de un símbolo (para los gráficos). */
  getHistory(symbol: string): PricePoint[] {
    return this.marketStream.getHistory(symbol.toUpperCase());
  }

  /** Perfiles (logo, nombre, capitalización) de las acciones vigiladas. Cacheado. */
  async getProfiles(): Promise<StockProfile[]> {
    if (this.profilesCache) return this.profilesCache;
    this.profilesCache = await Promise.all(
      this.symbols.map((symbol) =>
        this.marketData
          .getProfile(symbol)
          .catch(() => this.fallbackProfile(symbol)),
      ),
    );
    return this.profilesCache;
  }

  private fallbackProfile(symbol: string): StockProfile {
    const profile = new StockProfile();
    profile.symbol = symbol;
    profile.name = symbol;
    profile.logo = '';
    profile.marketCap = 0;
    profile.exchange = '';
    return profile;
  }
}
