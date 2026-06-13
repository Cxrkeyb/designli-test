import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceTokenOrmEntity } from './infrastructure/persistence/device-token.orm-entity';
import { DeviceTokenTypeOrmRepository } from './infrastructure/persistence/device-token.typeorm-repository';
import { DeviceTokenRepositoryPort } from './domain/ports/device-token.repository.port';
import { NotificationPort } from './domain/ports/notification.port';
import { FirebaseAdminClient } from './infrastructure/fcm/firebase-admin.client';
import { NotificationService } from './domain/services/notification.service';
import { DeviceTokenController } from './application/controllers/device-token.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceTokenOrmEntity])],
  controllers: [DeviceTokenController],
  providers: [
    NotificationService,
    {
      provide: DeviceTokenRepositoryPort,
      useClass: DeviceTokenTypeOrmRepository,
    },
    { provide: NotificationPort, useClass: FirebaseAdminClient },
  ],
  exports: [NotificationService],
})
export class NotificationsModule {}
