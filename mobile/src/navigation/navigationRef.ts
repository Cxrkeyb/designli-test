import { createNavigationContainerRef } from '@react-navigation/native';
import { TabParamList } from './types';

export const navigationRef = createNavigationContainerRef<TabParamList>();

/** Navega al detalle de un símbolo desde fuera de React (p.ej. al tocar un push). */
export function openStock(symbol: string): void {
  if (navigationRef.isReady()) {
    navigationRef.navigate('StocksTab', {
      screen: 'StockDetail',
      params: { symbol },
    });
  }
}
