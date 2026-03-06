import { Payment, PaymentMethod } from '@/domain/billing/payment.entity';
import { PaymentOrmEntity } from './entities/payment-orm.entity';

export class PaymentMapper {
  static toDomain(orm: PaymentOrmEntity): Payment {
    return new Payment(
      orm.id,
      orm.appointmentId,
      Number(orm.amount),
      orm.method as PaymentMethod,
      orm.paidAt,
      orm.receiptUrl,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: Payment): PaymentOrmEntity {
    const orm = new PaymentOrmEntity();
    orm.id = domain.id;
    orm.appointmentId = domain.appointmentId;
    orm.amount = domain.amount;
    orm.method = domain.method;
    orm.paidAt = domain.paidAt;
    orm.receiptUrl = domain.receiptUrl;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
