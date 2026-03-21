import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IAppointmentRepository } from '@/domain/appointments/appointment.repository.port';
import { Appointment } from '@/domain/appointments/appointment.entity';
import { AppointmentOrmEntity } from './entities/appointment-orm.entity';
import { AppointmentMapper } from './appointment.mapper';

@Injectable()
export class MikroOrmAppointmentRepository implements IAppointmentRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Appointment | null> {
    const orm = await this.em.findOne(AppointmentOrmEntity, { id });
    return orm ? AppointmentMapper.toDomain(orm) : null;
  }

  async findByStudio(studioId: string): Promise<Appointment[]> {
    const orms = await this.em.find(AppointmentOrmEntity, { studioId });
    return orms.map(AppointmentMapper.toDomain);
  }

  async findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]> {
    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');
    const orms = await this.em.find(AppointmentOrmEntity, {
      studioId,
      scheduledAt: { $gte: startOfDay, $lte: endOfDay },
    });
    return orms.map(AppointmentMapper.toDomain);
  }

  async findByArtist(artistId: string): Promise<Appointment[]> {
    const orms = await this.em.find(AppointmentOrmEntity, { artistId });
    return orms.map(AppointmentMapper.toDomain);
  }

  async findByClient(clientId: string): Promise<Appointment[]> {
    const orms = await this.em.find(AppointmentOrmEntity, { clientId });
    return orms.map(AppointmentMapper.toDomain);
  }

  async save(appointment: Appointment): Promise<Appointment> {
    const existing = await this.em.findOne(AppointmentOrmEntity, { id: appointment.id });
    if (existing) {
      this.em.assign(existing, AppointmentMapper.toOrm(appointment));
      await this.em.flush();
      return AppointmentMapper.toDomain(existing);
    }
    const orm = AppointmentMapper.toOrm(appointment);
    await this.em.persistAndFlush(orm);
    return AppointmentMapper.toDomain(orm);
  }

  async delete(id: string): Promise<void> {
    const orm = await this.em.findOneOrFail(AppointmentOrmEntity, { id });
    await this.em.removeAndFlush(orm);
  }
}
