import { IsNumber, IsNotEmpty, IsIn, IsOptional, IsDateString, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '@/domain/billing/payment.entity';
import { Type } from 'class-transformer';

const METHODS: PaymentMethod[] = ['cash', 'card', 'transfer'];

export class CreatePaymentDto {
  @ApiProperty({ example: 200.00 })
  @IsNumber()
  @Min(0.01)
  @Type(() => Number)
  amount!: number;

  @ApiProperty({ enum: METHODS })
  @IsIn(METHODS)
  method!: PaymentMethod;

  @ApiProperty({ required: false, example: '2025-06-01T15:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  paidAt?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  receiptUrl?: string;
}
