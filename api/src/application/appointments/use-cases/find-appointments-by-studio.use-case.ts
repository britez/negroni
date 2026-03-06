import { Inject, Injectable } from '@nestjs/common';
import { IAppointmentRepository, APPOINTMENT_REPOSITORY } from '@/domain/appointments/appointment.repository.port';
import { Appointment } from '@/domain/appointments/appointment.entity';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindAppointmentsByStudioUseCase implements UseCase<string, Appointment[]> {
  constructor(
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointmentRepository: IAppointmentRepository,
  ) {}

  async execute(studioId: string): Promise<Appointment[]> {
    return this.appointmentRepository.findByStudio(studioId);
  }
}
