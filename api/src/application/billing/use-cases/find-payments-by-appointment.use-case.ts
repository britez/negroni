import { Inject, Injectable } from '@nestjs/common';
import { IPaymentRepository, PAYMENT_REPOSITORY } from '@/domain/billing/payment.repository.port';
import { Payment } from '@/domain/billing/payment.entity';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindPaymentsByAppointmentUseCase implements UseCase<string, Payment[]> {
  constructor(
    @Inject(PAYMENT_REPOSITORY)
    private readonly paymentRepository: IPaymentRepository,
  ) {}

  async execute(appointmentId: string): Promise<Payment[]> {
    return this.paymentRepository.findByAppointment(appointmentId);
  }
}
