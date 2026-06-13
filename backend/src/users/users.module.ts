import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserOrmEntity } from './infrastructure/persistence/user.orm-entity';
import { UserTypeOrmRepository } from './infrastructure/persistence/user.typeorm-repository';
import { UserRepositoryPort } from './domain/ports/user.repository.port';
import { UserService } from './domain/services/user.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity])],
  providers: [
    UserService,
    { provide: UserRepositoryPort, useClass: UserTypeOrmRepository },
  ],
  exports: [UserService],
})
export class UsersModule {}
