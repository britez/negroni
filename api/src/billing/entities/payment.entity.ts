import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { AppointmentOrmEntity } from '../../appointments/infrastructure/persistence/entities/appointment-orm.entity';

export type PaymentMethod = 'cash' | 'card' | 'transfer';

@Entity({ tableName: 'payment' })
export class Payment {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => AppointmentOrmEntity)
  appointment!: AppointmentOrmEntity;

  @ApiProperty({ example: 5000 })
  @Property({ type: 'decimal' })
  amount!: number;

  @ApiProperty({ enum: ['cash', 'card', 'transfer'] })
  @Enum({ items: () => ['cash', 'card', 'transfer'] })
  method!: PaymentMethod;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true })
  paidAt?: Date;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true })
  receiptUrl?: string;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
