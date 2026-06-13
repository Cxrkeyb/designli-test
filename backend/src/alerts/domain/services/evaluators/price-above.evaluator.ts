import { Injectable } from '@nestjs/common';
import { AlertEvaluator } from './alert-evaluator.interface';
import { Alert, AlertDirection } from '../../entities/alert.entity';
import { PriceTick } from '../../../../stocks/domain/entities/price-tick.entity';

/**
 * Dispara cuando el precio sube por encima (o iguala) el objetivo.
 * Caso principal del requisito: "price goes higher than the price alert".
 */
@Injectable()
export class PriceAboveEvaluator implements AlertEvaluator {
  readonly direction: AlertDirection = 'above';

  isCrossed(alert: Alert, tick: PriceTick): boolean {
    return tick.price >= alert.targetPrice;
  }
}
