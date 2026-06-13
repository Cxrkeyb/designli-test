import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Subscription } from 'rxjs';
import { Alert, AlertDirection } from '../entities/alert.entity';
import { AlertRepositoryPort } from '../ports/alert.repository.port';
import { AlertEvaluator } from './evaluators/alert-evaluator.interface';
import { PriceAboveEvaluator } from './evaluators/price-above.evaluator';
import { PriceBelowEvaluator } from './evaluators/price-below.evaluator';
import { MarketStreamService } from '../../../stocks/domain/services/market-stream.service';
import { PriceTick } from '../../../stocks/domain/entities/price-tick.entity';
import { NotificationService } from '../../../notifications/domain/services/notification.service';
import { AlertsGateway } from '../../application/gateways/alerts.gateway';

/**
 * Motor de alertas (patrón evaluador, análogo al AlertEngine de la arquitectura
 * de referencia).
 *
 * Se suscribe al stream de ticks del mercado; por cada tick busca las alertas
 * activas del símbolo y, mediante el evaluador correspondiente a su dirección,
 * decide si se cruzó el umbral. Si se cruza: marca la alerta como disparada,
 * envía la notificación FCM y emite por Socket.IO.
 */
@Injectable()
export class AlertEngineService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AlertEngineService.name);
  private readonly evaluators: Map<AlertDirection, AlertEvaluator>;
  private subscription?: Subscription;

  constructor(
    private readonly alertRepo: AlertRepositoryPort,
    private readonly marketStream: MarketStreamService,
    private readonly notificationService: NotificationService,
    private readonly alertsGateway: AlertsGateway,
    priceAbove: PriceAboveEvaluator,
    priceBelow: PriceBelowEvaluator,
  ) {
    this.evaluators = new Map<AlertDirection, AlertEvaluator>([
      [priceAbove.direction, priceAbove],
      [priceBelow.direction, priceBelow],
    ]);
  }

  onModuleInit() {
    this.subscription = this.marketStream.stream$.subscribe((tick) => {
      void this.evaluate(tick);
    });
    this.logger.log('Motor de alertas suscrito al stream de mercado');
  }

  onModuleDestroy() {
    this.subscription?.unsubscribe();
  }

  async evaluate(tick: PriceTick): Promise<void> {
    let alerts: Alert[];
    try {
      alerts = await this.alertRepo.findActiveBySymbol(tick.symbol);
    } catch (err) {
      this.logger.error(
        `Error consultando alertas activas de ${tick.symbol}: ${
          err instanceof Error ? err.message : err
        }`,
      );
      return;
    }

    for (const alert of alerts) {
      const evaluator = this.evaluators.get(alert.direction);
      if (!evaluator?.isCrossed(alert, tick)) continue;

      // Disparo atómico: solo notifica si este proceso ganó la carrera.
      const triggered = await this.alertRepo.triggerIfActive(alert.id);
      if (!triggered) continue;
      await this.notify(triggered, tick);
    }
  }

  private async notify(alert: Alert, tick: PriceTick): Promise<void> {
    const arrow = alert.direction === 'above' ? 'superó' : 'cayó bajo';
    const message = {
      title: `Alerta ${alert.symbol}`,
      body: `${alert.symbol} ${arrow} $${alert.targetPrice} (precio actual $${tick.price})`,
      data: {
        alertId: alert.id,
        symbol: alert.symbol,
        targetPrice: String(alert.targetPrice),
        price: String(tick.price),
      },
    };

    try {
      await this.notificationService.notifyUser(alert.userId, message);
    } catch (err) {
      this.logger.error(
        `Error enviando notificación de alerta ${alert.id}: ${
          err instanceof Error ? err.message : err
        }`,
      );
    }

    this.alertsGateway.emitTriggered(alert);
    this.logger.log(
      `Alerta ${alert.id} disparada: ${alert.symbol} ${alert.direction} ${alert.targetPrice}`,
    );
  }
}
