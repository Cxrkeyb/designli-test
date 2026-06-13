/**
 * StockAlerts — React Native app
 * Login + lista de acciones en tiempo real + alertas de precio + FCM.
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ToastBanner } from './src/components/ToastBanner';
import { useAuthStore } from './src/store/auth.store';
import { useToastStore } from './src/store/toast.store';
import { useMarketStore } from './src/store/market.store';
import { useColors } from './src/hooks/useColors';
import { initFcm } from './src/services/fcm';
import { connectAlerts } from './src/services/socket';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 10_000 },
  },
});

function App(): React.JSX.Element {
  const hydrate = useAuthStore((s) => s.hydrate);
  const status = useAuthStore((s) => s.status);
  const colors = useColors();

  // Restaura la sesión persistida al iniciar.
  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Inicializa FCM (permiso + registro de token) cuando hay sesión.
  useEffect(() => {
    if (status !== 'authenticated') return;
    let cleanup = () => {};
    void initFcm().then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, [status]);

  // Socket de mercado único para toda la app (ciclo de vida según la sesión).
  useEffect(() => {
    if (status !== 'authenticated') return;
    const market = useMarketStore.getState();
    market.connect();
    return () => market.disconnect();
  }, [status]);

  // Banner in-app + refresco de la lista cuando una alerta se dispara
  // (un único socket de alertas, en cualquier pantalla).
  useEffect(() => {
    if (status !== 'authenticated') return;
    const socket = connectAlerts((alert) => {
      const verb = alert.direction === 'above' ? 'superó' : 'cayó bajo';
      useToastStore.getState().show({
        title: `Alerta ${alert.symbol}`,
        body: `${alert.symbol} ${verb} $${alert.targetPrice.toFixed(2)}`,
      });
      void queryClient.invalidateQueries({ queryKey: ['alerts'] });
    });
    return () => {
      socket.disconnect();
    };
  }, [status]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <QueryClientProvider client={queryClient}>
        <RootNavigator />
      </QueryClientProvider>
      <ToastBanner />
    </SafeAreaProvider>
  );
}

export default App;
