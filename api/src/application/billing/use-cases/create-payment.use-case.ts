import { Inject, Injectable } from '@nestjs/common';
import { IPaymentRepository, PAYMENT_REPOSITORY } from '@/domain/billing/payment.repository.port';
import { Payment, PaymentMethod } from '@/domain/billing/payment.entity';
import { UseCase } from '@/common/domain';

export interface CreatePaymentInput {
  appointmentId: string;
  amount: number;
  method: PaymentMethod;
  paidAt?: Date;
  receiptUrl?: string;
}

@Injectable()
export class CreatePaymentUseCase implements UseCase<CreatePaymentInput, Payment> {
  constructor(
    @Inject(PAYMENT_REPOSITORY)
    private readonly paymentRepository: IPaymentRepository,
  ) {}

  async execute(input: CreatePaymentInput): Promise<Payment> {
    const now = new Date();
    const payment = new Payment(
      crypto.randomUUID(),
      input.appointmentId,
      input.amount,
      input.method,
      input.paidAt,
      input.receiptUrl,
      now,
      now,
    );
    return this.paymentRepository.save(payment);
  }
}
