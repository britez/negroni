import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { AppointmentOrmEntity } from '@/appointments/infrastructure/persistence/entities/appointment-orm.entity';

export type PaymentMethodORM = 'cash' | 'card' | 'transfer';

@Entity({ tableName: 'payment' })
export class PaymentOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => AppointmentOrmEntity)
  appointment!: AppointmentOrmEntity;

  @Property()
  appointmentId!: string;

  @Property({ type: 'decimal' })
  amount!: number;

  @Enum({ items: () => ['cash', 'card', 'transfer'] })
  method!: PaymentMethodORM;

  @Property({ nullable: true })
  paidAt?: Date;

  @Property({ nullable: true })
  receiptUrl?: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
