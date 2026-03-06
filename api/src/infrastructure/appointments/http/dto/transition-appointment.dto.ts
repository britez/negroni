import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AppointmentStatus } from '@/domain/appointments/appointment.entity';

const STATUSES: AppointmentStatus[] = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
];

export class TransitionAppointmentDto {
  @ApiProperty({ enum: STATUSES })
  @IsIn(STATUSES)
  status!: AppointmentStatus;
}
