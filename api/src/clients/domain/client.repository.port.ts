import { Client } from './client.entity';

export const CLIENT_REPOSITORY = Symbol('IClientRepository');

export interface IClientRepository {
  findById(id: string): Promise<Client | null>;
  findByStudio(studioId: string): Promise<Client[]>;
  findByEmail(email: string): Promise<Client | null>;
  save(client: Client): Promise<Client>;
  delete(id: string): Promise<void>;
}
