import { io, Socket } from 'socket.io-client';
import { WS_ALERTS_URL, WS_STOCKS_URL } from '../config/env';
import { useAuthStore } from '../store/auth.store';
import { Alert, PriceTick } from '../types';

function authOpts() {
  return {
    transports: ['websocket'],
    auth: { token: useAuthStore.getState().token ?? '' },
  };
}

/**
 * Conexión Socket.IO al namespace /stocks: recibe ticks de precio en tiempo real.
 * Autentica el handshake con el JWT de la sesión.
 */
export function connectStocks(onPrice: (tick: PriceTick) => void): Socket {
  const socket = io(WS_STOCKS_URL, authOpts());
  socket.on('price', onPrice);
  return socket;
}

/**
 * Conexión Socket.IO al namespace /alerts: avisa cuando una alerta se dispara.
 */
export function connectAlerts(onTriggered: (alert: Alert) => void): Socket {
  const socket = io(WS_ALERTS_URL, authOpts());
  socket.on('alert-triggered', onTriggered);
  return socket;
}
