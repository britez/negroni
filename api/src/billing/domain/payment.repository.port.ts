import { Payment } from './payment.entity';

export const PAYMENT_REPOSITORY = Symbol('IPaymentRepository');

export interface IPaymentRepository {
  findById(id: string): Promise<Payment | null>;
  findByAppointment(appointmentId: string): Promise<Payment[]>;
  save(payment: Payment): Promise<Payment>;
}
