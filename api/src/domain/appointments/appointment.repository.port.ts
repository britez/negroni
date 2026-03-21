import { Appointment } from './appointment.entity';

export const APPOINTMENT_REPOSITORY = Symbol('IAppointmentRepository');

export interface IAppointmentRepository {
  findById(id: string): Promise<Appointment | null>;
  findByStudio(studioId: string): Promise<Appointment[]>;
  findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]>;
  findByArtist(artistId: string): Promise<Appointment[]>;
  findByClient(clientId: string): Promise<Appointment[]>;
  save(appointment: Appointment): Promise<Appointment>;
  delete(id: string): Promise<void>;
}
