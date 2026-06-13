import { Alert } from '../../domain/entities/alert.entity';
import { AlertOrmEntity } from '../persistence/alert.orm-entity';

export class AlertMapper {
  static toDomain(orm: AlertOrmEntity): Alert {
    const alert = new Alert();
    alert.id = orm.id;
    alert.userId = orm.userId;
    alert.symbol = orm.symbol;
    alert.targetPrice = Number(orm.targetPrice);
    alert.direction = orm.direction;
    alert.status = orm.status;
    alert.triggeredAt = orm.triggeredAt;
    alert.createdAt = orm.createdAt;
    alert.updatedAt = orm.updatedAt;
    return alert;
  }

  static toOrm(domain: Alert): AlertOrmEntity {
    const orm = new AlertOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.userId = domain.userId;
    orm.symbol = domain.symbol;
    orm.targetPrice = domain.targetPrice;
    orm.direction = domain.direction;
    orm.status = domain.status;
    orm.triggeredAt = domain.triggeredAt;
    return orm;
  }
}
