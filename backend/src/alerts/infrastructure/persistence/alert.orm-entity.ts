import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import {
  AlertDirection,
  AlertStatus,
} from '../../domain/entities/alert.entity';

@Entity('alerts')
@Index(['symbol', 'status'])
export class AlertOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'varchar', length: 20 })
  symbol: string;

  @Column({
    type: 'decimal',
    precision: 18,
    scale: 4,
    name: 'target_price',
  })
  targetPrice: number;

  @Column({ type: 'varchar', length: 10 })
  direction: AlertDirection;

  @Column({ type: 'varchar', length: 12, default: 'active' })
  status: AlertStatus;

  @Column({ type: 'timestamptz', name: 'triggered_at', nullable: true })
  triggeredAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
