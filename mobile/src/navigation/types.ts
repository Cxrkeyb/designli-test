import type { NavigatorScreenParams } from '@react-navigation/native';

export type StocksStackParamList = {
  StocksList: undefined;
  StockDetail: { symbol: string };
};

export type AlertsStackParamList = {
  AlertsList: undefined;
  CreateAlert: { symbol?: string } | undefined;
};

export type TabParamList = {
  StocksTab: NavigatorScreenParams<StocksStackParamList>;
  AlertsTab: NavigatorScreenParams<AlertsStackParamList>;
};
