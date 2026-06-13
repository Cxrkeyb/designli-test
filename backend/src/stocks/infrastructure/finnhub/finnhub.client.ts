import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { MarketDataProviderPort } from '../../domain/ports/market-data.provider.port';
import { Quote } from '../../domain/entities/quote.entity';
import { StockProfile } from '../../domain/entities/stock-profile.entity';

interface FinnhubQuoteResponse {
  c: number; // current
  h: number; // high
  l: number; // low
  o: number; // open
  pc: number; // previous close
  d: number | null; // change
  dp: number | null; // percent change
  t: number; // epoch seconds
}

interface FinnhubProfileResponse {
  name?: string;
  logo?: string;
  marketCapitalization?: number;
  exchange?: string;
}

/**
 * Implementación de MarketDataProviderPort sobre la API REST de Finnhub.
 */
@Injectable()
export class FinnhubClient extends MarketDataProviderPort {
  private readonly logger = new Logger(FinnhubClient.name);
  private readonly http: AxiosInstance;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    super();
    this.apiKey = this.configService.getOrThrow<string>('FINNHUB_API_KEY');
    this.http = axios.create({
      baseURL: 'https://finnhub.io/api/v1',
      timeout: 8000,
    });
  }

  async getQuote(symbol: string): Promise<Quote> {
    const { data } = await this.http.get<FinnhubQuoteResponse>('/quote', {
      params: { symbol, token: this.apiKey },
    });

    const quote = new Quote();
    quote.symbol = symbol;
    quote.current = data.c;
    quote.high = data.h;
    quote.low = data.l;
    quote.open = data.o;
    quote.previousClose = data.pc;
    quote.change = data.d ?? 0;
    quote.percentChange = data.dp ?? 0;
    quote.timestamp = data.t ? data.t * 1000 : Date.now();
    return quote;
  }

  async getProfile(symbol: string): Promise<StockProfile> {
    const { data } = await this.http.get<FinnhubProfileResponse>(
      '/stock/profile2',
      { params: { symbol, token: this.apiKey } },
    );

    const profile = new StockProfile();
    profile.symbol = symbol;
    profile.name = data.name ?? symbol;
    profile.logo = data.logo ?? '';
    profile.marketCap = data.marketCapitalization ?? 0;
    profile.exchange = data.exchange ?? '';
    return profile;
  }
}
