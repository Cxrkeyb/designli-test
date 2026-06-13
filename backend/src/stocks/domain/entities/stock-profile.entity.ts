/**
 * Perfil de una empresa (Finnhub /stock/profile2): logo, nombre y capitalización.
 */
export class StockProfile {
  symbol: string;
  name: string;
  logo: string;
  marketCap: number; // en millones (moneda de la empresa)
  exchange: string;
}
