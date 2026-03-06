import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PaymentOrmEntity } from './infrastructure/persistence/entities/payment-orm.entity';
import { MikroOrmPaymentRepository } from './infrastructure/persistence/mikroorm-payment.repository';
import { BillingController } from './infrastructure/http/billing.controller';
import { PAYMENT_REPOSITORY } from './domain/payment.repository.port';
import { CreatePaymentUseCase } from './application/use-cases/create-payment.use-case';
import { FindPaymentsByAppointmentUseCase } from './application/use-cases/find-payments-by-appointment.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([PaymentOrmEntity])],
  controllers: [BillingController],
  providers: [
    { provide: PAYMENT_REPOSITORY, useClass: MikroOrmPaymentRepository },
    CreatePaymentUseCase,
    FindPaymentsByAppointmentUseCase,
  ],
})
export class BillingModule {}
