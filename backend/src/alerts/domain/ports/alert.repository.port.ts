import { Alert } from '../entities/alert.entity';

export abstract class AlertRepositoryPort {
  abstract findByUser(userId: string): Promise<Alert[]>;
  abstract findByIdForUser(id: string, userId: string): Promise<Alert | null>;
  abstract findActiveBySymbol(symbol: string): Promise<Alert[]>;
  abstract save(alert: Alert): Promise<Alert>;
  /**
   * Marca la alerta como disparada SOLO si sigue 'active' (operación atómica).
   * Devuelve la alerta si la afectó (este proceso ganó la carrera), o null si ya
   * estaba disparada por otro tick/instancia. Evita el doble disparo.
   */
  abstract triggerIfActive(id: string): Promise<Alert | null>;
  abstract delete(id: string): Promise<void>;
}
