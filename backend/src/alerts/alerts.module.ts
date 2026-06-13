import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertOrmEntity } from './infrastructure/persistence/alert.orm-entity';
import { AlertTypeOrmRepository } from './infrastructure/persistence/alert.typeorm-repository';
import { AlertRepositoryPort } from './domain/ports/alert.repository.port';
import { AlertService } from './domain/services/alert.service';
import { AlertEngineService } from './domain/services/alert-engine.service';
import { PriceAboveEvaluator } from './domain/services/evaluators/price-above.evaluator';
import { PriceBelowEvaluator } from './domain/services/evaluators/price-below.evaluator';
import { AlertController } from './application/controllers/alert.controller';
import { AlertsGateway } from './application/gateways/alerts.gateway';
import { StocksModule } from '../stocks/stocks.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AlertOrmEntity]),
    StocksModule,
    NotificationsModule,
  ],
  controllers: [AlertController],
  providers: [
    AlertService,
    AlertEngineService,
    AlertsGateway,
    PriceAboveEvaluator,
    PriceBelowEvaluator,
    { provide: AlertRepositoryPort, useClass: AlertTypeOrmRepository },
  ],
  exports: [AlertService],
})
export class AlertsModule {}
