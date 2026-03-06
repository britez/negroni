import { Appointment, AppointmentStatus } from '@/domain/appointments/appointment.entity';
import { AppointmentOrmEntity } from './entities/appointment-orm.entity';

export class AppointmentMapper {
  static toDomain(orm: AppointmentOrmEntity): Appointment {
    return new Appointment(
      orm.id,
      orm.studioId,
      orm.artistId,
      orm.clientId,
      orm.scheduledAt,
      orm.durationMin,
      orm.status as AppointmentStatus,
      orm.depositAmount !== undefined ? Number(orm.depositAmount) : undefined,
      orm.totalAmount !== undefined ? Number(orm.totalAmount) : undefined,
      orm.notes,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: Appointment): AppointmentOrmEntity {
    const orm = new AppointmentOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.artistId = domain.artistId;
    orm.clientId = domain.clientId;
    orm.scheduledAt = domain.scheduledAt;
    orm.durationMin = domain.durationMin;
    orm.status = domain.status;
    orm.depositAmount = domain.depositAmount;
    orm.totalAmount = domain.totalAmount;
    orm.notes = domain.notes;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
