import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Payment } from './entities/payment.entity';

@Module({
  imports: [MikroOrmModule.forFeature([Payment])],
  exports: [MikroOrmModule],
})
export class BillingModule {}
