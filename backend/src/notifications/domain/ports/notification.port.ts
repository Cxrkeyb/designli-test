export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, string>;
}

/**
 * Port del proveedor de notificaciones push.
 * La implementación concreta (FCM) vive en infrastructure, de modo que el dominio
 * no depende de firebase-admin (inversión de dependencias / SOLID).
 */
export abstract class NotificationPort {
  /**
   * Envía un mensaje a una lista de device tokens.
   * @returns los tokens que resultaron inválidos (para limpieza).
   */
  abstract sendToTokens(
    tokens: string[],
    message: PushMessage,
  ): Promise<{ invalidTokens: string[] }>;
}
