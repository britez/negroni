import { Inject, Injectable } from '@nestjs/common';
import { IAppointmentRepository, APPOINTMENT_REPOSITORY } from '@/domain/appointments/appointment.repository.port';
import { Appointment } from '@/domain/appointments/appointment.entity';
import { UseCase } from '@/common/domain';

export interface CreateAppointmentInput {
  studioId: string;
  artistId: string;
  clientId: string;
  scheduledAt: Date;
  durationMin: number;
  depositAmount?: number;
  totalAmount?: number;
  notes?: string;
}

@Injectable()
export class CreateAppointmentUseCase implements UseCase<CreateAppointmentInput, Appointment> {
  constructor(
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointmentRepository: IAppointmentRepository,
  ) {}

  async execute(input: CreateAppointmentInput): Promise<Appointment> {
    const now = new Date();
    const appointment = new Appointment(
      crypto.randomUUID(),
      input.studioId,
      input.artistId,
      input.clientId,
      input.scheduledAt,
      input.durationMin,
      'pending',
      input.depositAmount,
      input.totalAmount,
      input.notes,
      now,
      now,
    );
    return this.appointmentRepository.save(appointment);
  }
}
