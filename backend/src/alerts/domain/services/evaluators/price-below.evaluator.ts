import { Injectable } from '@nestjs/common';
import { AlertEvaluator } from './alert-evaluator.interface';
import { Alert, AlertDirection } from '../../entities/alert.entity';
import { PriceTick } from '../../../../stocks/domain/entities/price-tick.entity';

/**
 * Dispara cuando el precio baja por debajo (o iguala) el objetivo.
 */
@Injectable()
export class PriceBelowEvaluator implements AlertEvaluator {
  readonly direction: AlertDirection = 'below';

  isCrossed(alert: Alert, tick: PriceTick): boolean {
    return tick.price <= alert.targetPrice;
  }
}
