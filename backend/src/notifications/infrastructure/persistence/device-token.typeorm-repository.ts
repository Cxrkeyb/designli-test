import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceTokenRepositoryPort } from '../../domain/ports/device-token.repository.port';
import { DeviceToken } from '../../domain/entities/device-token.entity';
import { DeviceTokenOrmEntity } from './device-token.orm-entity';
import { DeviceTokenMapper } from '../mappers/device-token.mapper';

@Injectable()
export class DeviceTokenTypeOrmRepository extends DeviceTokenRepositoryPort {
  constructor(
    @InjectRepository(DeviceTokenOrmEntity)
    private readonly repo: Repository<DeviceTokenOrmEntity>,
  ) {
    super();
  }

  async findByToken(token: string): Promise<DeviceToken | null> {
    const entity = await this.repo.findOne({ where: { token } });
    return entity ? DeviceTokenMapper.toDomain(entity) : null;
  }

  async findByUserId(userId: string): Promise<DeviceToken[]> {
    const entities = await this.repo.find({ where: { userId } });
    return entities.map((e) => DeviceTokenMapper.toDomain(e));
  }

  async save(deviceToken: DeviceToken): Promise<DeviceToken> {
    const orm = DeviceTokenMapper.toOrm(deviceToken);
    const saved = await this.repo.save(orm);
    return DeviceTokenMapper.toDomain(saved);
  }

  async deleteByToken(token: string): Promise<void> {
    await this.repo.delete({ token });
  }
}
