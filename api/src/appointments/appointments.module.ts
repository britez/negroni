import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { AppointmentOrmEntity } from './infrastructure/persistence/entities/appointment-orm.entity';
import { MikroOrmAppointmentRepository } from './infrastructure/persistence/mikroorm-appointment.repository';
import { AppointmentsController } from './infrastructure/http/appointments.controller';
import { APPOINTMENT_REPOSITORY } from './domain/appointment.repository.port';
import { CreateAppointmentUseCase } from './application/use-cases/create-appointment.use-case';
import { FindAppointmentsByStudioUseCase } from './application/use-cases/find-appointments-by-studio.use-case';
import { FindAppointmentByIdUseCase } from './application/use-cases/find-appointment-by-id.use-case';
import { TransitionAppointmentStatusUseCase } from './application/use-cases/transition-appointment-status.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([AppointmentOrmEntity])],
  controllers: [AppointmentsController],
  providers: [
    { provide: APPOINTMENT_REPOSITORY, useClass: MikroOrmAppointmentRepository },
    CreateAppointmentUseCase,
    FindAppointmentsByStudioUseCase,
    FindAppointmentByIdUseCase,
    TransitionAppointmentStatusUseCase,
  ],
})
export class AppointmentsModule {}
