import { Quote } from '../entities/quote.entity';
import { StockProfile } from '../entities/stock-profile.entity';

/**
 * Port del proveedor de datos de mercado.
 * La implementación concreta (Finnhub) vive en infrastructure; el dominio depende
 * solo de este contrato (inversión de dependencias / SOLID).
 */
export abstract class MarketDataProviderPort {
  abstract getQuote(symbol: string): Promise<Quote>;
  abstract getProfile(symbol: string): Promise<StockProfile>;
}
