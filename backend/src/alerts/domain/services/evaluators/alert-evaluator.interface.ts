import { Alert, AlertDirection } from '../../entities/alert.entity';
import { PriceTick } from '../../../../stocks/domain/entities/price-tick.entity';

/**
 * Estrategia de evaluación de una alerta frente a un tick de precio.
 * Añadir una nueva dirección = añadir un evaluador (Open/Closed Principle),
 * sin tocar el motor de alertas.
 */
export interface AlertEvaluator {
  readonly direction: AlertDirection;
  isCrossed(alert: Alert, tick: PriceTick): boolean;
}
