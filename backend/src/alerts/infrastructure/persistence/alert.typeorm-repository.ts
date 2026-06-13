import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertRepositoryPort } from '../../domain/ports/alert.repository.port';
import { Alert } from '../../domain/entities/alert.entity';
import { AlertOrmEntity } from './alert.orm-entity';
import { AlertMapper } from '../mappers/alert.mapper';
import { EntityNotFoundException } from '../../../common/exceptions/domain.exceptions';

@Injectable()
export class AlertTypeOrmRepository extends AlertRepositoryPort {
  constructor(
    @InjectRepository(AlertOrmEntity)
    private readonly repo: Repository<AlertOrmEntity>,
  ) {
    super();
  }

  async findByUser(userId: string): Promise<Alert[]> {
    const entities = await this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return entities.map((e) => AlertMapper.toDomain(e));
  }

  async findByIdForUser(id: string, userId: string): Promise<Alert | null> {
    const entity = await this.repo.findOne({ where: { id, userId } });
    return entity ? AlertMapper.toDomain(entity) : null;
  }

  async findActiveBySymbol(symbol: string): Promise<Alert[]> {
    const entities = await this.repo.find({
      where: { symbol, status: 'active' },
    });
    return entities.map((e) => AlertMapper.toDomain(e));
  }

  async save(alert: Alert): Promise<Alert> {
    const orm = AlertMapper.toOrm(alert);
    const saved = await this.repo.save(orm);
    return AlertMapper.toDomain(saved);
  }

  async triggerIfActive(id: string): Promise<Alert | null> {
    // UPDATE ... WHERE id = ? AND status = 'active' — atómico: solo un proceso gana.
    const result = await this.repo.update(
      { id, status: 'active' },
      { status: 'triggered', triggeredAt: new Date() },
    );
    if (!result.affected) return null;
    const entity = await this.repo.findOne({ where: { id } });
    return entity ? AlertMapper.toDomain(entity) : null;
  }

  async delete(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new EntityNotFoundException('Alert', id);
    }
  }
}
