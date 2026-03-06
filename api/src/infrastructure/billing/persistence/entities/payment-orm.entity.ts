import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { AppointmentOrmEntity } from '@/infrastructure/appointments/persistence/entities/appointment-orm.entity';

export type PaymentMethodORM = 'cash' | 'card' | 'transfer';

@Entity({ tableName: 'payment' })
export class PaymentOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => AppointmentOrmEntity, { mapToPk: true, fieldName: 'appointment_id' })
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
