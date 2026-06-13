import { Injectable, Logger } from '@nestjs/common';
import { DeviceToken, DevicePlatform } from '../entities/device-token.entity';
import { DeviceTokenRepositoryPort } from '../ports/device-token.repository.port';
import { NotificationPort, PushMessage } from '../ports/notification.port';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly deviceTokenRepo: DeviceTokenRepositoryPort,
    private readonly notificationPort: NotificationPort,
  ) {}

  /**
   * Registra (o actualiza) el device token de un usuario para FCM.
   */
  async registerToken(data: {
    userId: string;
    token: string;
    platform: DevicePlatform;
  }): Promise<DeviceToken> {
    const existing = await this.deviceTokenRepo.findByToken(data.token);
    const deviceToken = existing ?? new DeviceToken();
    deviceToken.userId = data.userId;
    deviceToken.token = data.token;
    deviceToken.platform = data.platform;
    return this.deviceTokenRepo.save(deviceToken);
  }

  /**
   * Envía una notificación push a todos los dispositivos de un usuario.
   * Limpia automáticamente los tokens que FCM reporte como inválidos.
   */
  async notifyUser(userId: string, message: PushMessage): Promise<void> {
    const devices = await this.deviceTokenRepo.findByUserId(userId);
    if (devices.length === 0) {
      this.logger.warn(
        `Usuario ${userId} no tiene device tokens; se omite la notificación`,
      );
      return;
    }

    const tokens = devices.map((d) => d.token);
    const { invalidTokens } = await this.notificationPort.sendToTokens(
      tokens,
      message,
    );

    for (const token of invalidTokens) {
      await this.deviceTokenRepo.deleteByToken(token);
      this.logger.log(`Token inválido eliminado: ${token.slice(0, 12)}...`);
    }
  }
}
