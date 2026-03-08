import { Client } from './client.entity';

export const CLIENT_REPOSITORY = Symbol('IClientRepository');

export interface IClientRepository {
  findById(id: string): Promise<Client | null>;
  findByStudio(studioId: string): Promise<Client[]>;
  findByEmail(email: string): Promise<Client | null>;
  /** Returns the client with the given email within a specific studio (for uniqueness check). */
  findByEmailAndStudio(email: string, studioId: string): Promise<Client | null>;
  save(client: Client): Promise<Client>;
  delete(id: string): Promise<void>;
}
