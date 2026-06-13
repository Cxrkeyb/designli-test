import { DeviceToken } from '../../domain/entities/device-token.entity';
import { DeviceTokenOrmEntity } from '../persistence/device-token.orm-entity';

export class DeviceTokenMapper {
  static toDomain(orm: DeviceTokenOrmEntity): DeviceToken {
    const dt = new DeviceToken();
    dt.id = orm.id;
    dt.userId = orm.userId;
    dt.token = orm.token;
    dt.platform = orm.platform;
    dt.createdAt = orm.createdAt;
    dt.updatedAt = orm.updatedAt;
    return dt;
  }

  static toOrm(domain: DeviceToken): DeviceTokenOrmEntity {
    const orm = new DeviceTokenOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.userId = domain.userId;
    orm.token = domain.token;
    orm.platform = domain.platform;
    return orm;
  }
}
