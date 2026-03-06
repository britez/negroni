import { Inject, Injectable } from '@nestjs/common';
import { IAppointmentRepository, APPOINTMENT_REPOSITORY } from '@/domain/appointments/appointment.repository.port';
import { Appointment } from '@/domain/appointments/appointment.entity';
import { AppointmentNotFoundException } from '@/domain/appointments/appointment.exceptions';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindAppointmentByIdUseCase implements UseCase<string, Appointment> {
  constructor(
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointmentRepository: IAppointmentRepository,
  ) {}

  async execute(id: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findById(id);
    if (!appointment) throw new AppointmentNotFoundException(id);
    return appointment;
  }
}
