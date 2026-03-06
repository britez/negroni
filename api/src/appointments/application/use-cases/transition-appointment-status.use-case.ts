import { Inject, Injectable } from '@nestjs/common';
import { IAppointmentRepository, APPOINTMENT_REPOSITORY } from '../../domain/appointment.repository.port';
import { Appointment, AppointmentStatus } from '../../domain/appointment.entity';
import { AppointmentNotFoundException } from '../../domain/appointment.exceptions';
import { UseCase } from '@/common/domain';

export interface TransitionAppointmentInput {
  id: string;
  status: AppointmentStatus;
}

@Injectable()
export class TransitionAppointmentStatusUseCase
  implements UseCase<TransitionAppointmentInput, Appointment>
{
  constructor(
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointmentRepository: IAppointmentRepository,
  ) {}

  async execute(input: TransitionAppointmentInput): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findById(input.id);
    if (!appointment) throw new AppointmentNotFoundException(input.id);

    appointment.transition(input.status);
    return this.appointmentRepository.save(appointment);
  }
}
