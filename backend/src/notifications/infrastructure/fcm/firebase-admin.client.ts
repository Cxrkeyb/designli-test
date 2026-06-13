import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as admin from 'firebase-admin';
import {
  NotificationPort,
  PushMessage,
} from '../../domain/ports/notification.port';

/**
 * Implementación de NotificationPort sobre Firebase Cloud Messaging (firebase-admin).
 *
 * Si no hay service account configurado, entra en "modo log": no falla, solo
 * registra el mensaje en consola. Esto permite correr el backend en local/CI sin
 * credenciales de Firebase.
 */
@Injectable()
export class FirebaseAdminClient
  extends NotificationPort
  implements OnModuleInit
{
  private readonly logger = new Logger(FirebaseAdminClient.name);
  private app: admin.app.App | null = null;

  constructor(private readonly configService: ConfigService) {
    super();
  }

  onModuleInit() {
    const path = this.configService.get<string>(
      'FIREBASE_SERVICE_ACCOUNT_PATH',
    );
    if (!path || !fs.existsSync(path)) {
      this.logger.warn(
        'FIREBASE_SERVICE_ACCOUNT_PATH no configurado o inexistente. ' +
          'FCM en modo log (no se enviarán push reales).',
      );
      return;
    }

    try {
      const serviceAccount = JSON.parse(
        fs.readFileSync(path, 'utf8'),
      ) as admin.ServiceAccount;
      this.app =
        admin.apps.length > 0
          ? admin.app()
          : admin.initializeApp({
              credential: admin.credential.cert(serviceAccount),
            });
      this.logger.log('Firebase Admin inicializado para FCM');
    } catch (err) {
      this.logger.error(
        `No se pudo inicializar Firebase Admin: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  async sendToTokens(
    tokens: string[],
    message: PushMessage,
  ): Promise<{ invalidTokens: string[] }> {
    if (tokens.length === 0) return { invalidTokens: [] };

    if (!this.app) {
      this.logger.log(
        `[FCM modo log] "${message.title}" → ${message.body} (${tokens.length} token(s))`,
      );
      return { invalidTokens: [] };
    }

    const response = await admin.messaging().sendEachForMulticast({
      tokens,
      notification: { title: message.title, body: message.body },
      data: message.data ?? {},
      android: { priority: 'high' },
    });

    const invalidTokens: string[] = [];
    response.responses.forEach((res, idx) => {
      if (!res.success) {
        const code = res.error?.code ?? '';
        if (
          code === 'messaging/registration-token-not-registered' ||
          code === 'messaging/invalid-registration-token'
        ) {
          invalidTokens.push(tokens[idx]);
        } else {
          this.logger.warn(`Error enviando a token ${idx}: ${code}`);
        }
      }
    });

    this.logger.log(
      `FCM enviado: ${response.successCount} ok, ${response.failureCount} fallos`,
    );
    return { invalidTokens };
  }
}
