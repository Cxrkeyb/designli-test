import { DeviceToken } from '../entities/device-token.entity';

export abstract class DeviceTokenRepositoryPort {
  abstract findByToken(token: string): Promise<DeviceToken | null>;
  abstract findByUserId(userId: string): Promise<DeviceToken[]>;
  abstract save(deviceToken: DeviceToken): Promise<DeviceToken>;
  abstract deleteByToken(token: string): Promise<void>;
}
