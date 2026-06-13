import { Injectable } from '@nestjs/common';
import { Alert, AlertDirection } from '../entities/alert.entity';
import { AlertRepositoryPort } from '../ports/alert.repository.port';
import {
  BusinessRuleException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exceptions';

@Injectable()
export class AlertService {
  constructor(private readonly alertRepo: AlertRepositoryPort) {}

  findByUser(userId: string): Promise<Alert[]> {
    return this.alertRepo.findByUser(userId);
  }

  async findOne(id: string, userId: string): Promise<Alert> {
    const alert = await this.alertRepo.findByIdForUser(id, userId);
    if (!alert) {
      throw new EntityNotFoundException('Alert', id);
    }
    return alert;
  }

  async create(
    userId: string,
    data: { symbol: string; targetPrice: number; direction: AlertDirection },
  ): Promise<Alert> {
    if (data.targetPrice <= 0) {
      throw new BusinessRuleException('targetPrice debe ser mayor a 0');
    }

    const alert = new Alert();
    alert.userId = userId;
    alert.symbol = data.symbol.toUpperCase().trim();
    alert.targetPrice = data.targetPrice;
    alert.direction = data.direction;
    alert.status = 'active';
    alert.triggeredAt = null;
    return this.alertRepo.save(alert);
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.findOne(id, userId);
    await this.alertRepo.delete(id);
  }
}
