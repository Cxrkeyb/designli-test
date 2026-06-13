export type AlertDirection = 'above' | 'below';
export type AlertStatus = 'active' | 'triggered';

/**
 * Alerta de precio creada por un usuario.
 * Cuando el precio del símbolo cruza targetPrice en la dirección indicada,
 * la alerta se dispara (status = 'triggered') y se envía una notificación FCM.
 */
export class Alert {
  id: string;
  userId: string;
  symbol: string;
  targetPrice: number;
  direction: AlertDirection;
  status: AlertStatus;
  triggeredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
