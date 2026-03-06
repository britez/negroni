import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard } from '@/common';
import { CreatePaymentUseCase } from '@/application/billing/use-cases/create-payment.use-case';
import { FindPaymentsByAppointmentUseCase } from '@/application/billing/use-cases/find-payments-by-appointment.use-case';
import { CreatePaymentDto } from './dto/create-payment.dto';

@ApiTags('billing')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/appointments/:appointmentId/payments')
export class BillingController {
  constructor(
    private readonly createPaymentUseCase: CreatePaymentUseCase,
    private readonly findPaymentsByAppointmentUseCase: FindPaymentsByAppointmentUseCase,
  ) {}

  @ApiOperation({ summary: 'Record a payment for an appointment' })
  @Post()
  create(@Param('appointmentId') appointmentId: string, @Body() dto: CreatePaymentDto) {
    return this.createPaymentUseCase.execute({
      appointmentId,
      amount: dto.amount,
      method: dto.method,
      paidAt: dto.paidAt ? new Date(dto.paidAt) : undefined,
      receiptUrl: dto.receiptUrl,
    });
  }

  @ApiOperation({ summary: 'List all payments for an appointment' })
  @Get()
  findAll(@Param('appointmentId') appointmentId: string) {
    return this.findPaymentsByAppointmentUseCase.execute(appointmentId);
  }
}
