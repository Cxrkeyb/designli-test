export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Quote {
  symbol: string;
  current: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  change: number;
  percentChange: number;
  timestamp: number;
}

export interface PricePoint {
  timestamp: number;
  price: number;
}

export interface PriceTick {
  symbol: string;
  price: number;
  timestamp: number;
}

export interface StockProfile {
  symbol: string;
  name: string;
  logo: string;
  marketCap: number;
  exchange: string;
}

export type AlertDirection = 'above' | 'below';
export type AlertStatus = 'active' | 'triggered';

export interface Alert {
  id: string;
  userId: string;
  symbol: string;
  targetPrice: number;
  direction: AlertDirection;
  status: AlertStatus;
  triggeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAlertInput {
  symbol: string;
  targetPrice: number;
  direction: AlertDirection;
}
