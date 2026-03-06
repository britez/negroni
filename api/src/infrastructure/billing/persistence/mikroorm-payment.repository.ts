import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IPaymentRepository } from '@/domain/billing/payment.repository.port';
import { Payment } from '@/domain/billing/payment.entity';
import { PaymentOrmEntity } from './entities/payment-orm.entity';
import { PaymentMapper } from './payment.mapper';

@Injectable()
export class MikroOrmPaymentRepository implements IPaymentRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Payment | null> {
    const orm = await this.em.findOne(PaymentOrmEntity, { id });
    return orm ? PaymentMapper.toDomain(orm) : null;
  }

  async findByAppointment(appointmentId: string): Promise<Payment[]> {
    const orms = await this.em.find(PaymentOrmEntity, { appointmentId });
    return orms.map(PaymentMapper.toDomain);
  }

  async save(payment: Payment): Promise<Payment> {
    const existing = await this.em.findOne(PaymentOrmEntity, { id: payment.id });
    if (existing) {
      this.em.assign(existing, PaymentMapper.toOrm(payment));
      await this.em.flush();
      return PaymentMapper.toDomain(existing);
    }
    const orm = PaymentMapper.toOrm(payment);
    await this.em.persistAndFlush(orm);
    return PaymentMapper.toDomain(orm);
  }
}
