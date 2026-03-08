import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IClientRepository } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { ClientOrmEntity } from './entities/client-orm.entity';
import { ClientMapper } from './client.mapper';

@Injectable()
export class MikroOrmClientRepository implements IClientRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Client | null> {
    const orm = await this.em.findOne(ClientOrmEntity, { id });
    return orm ? ClientMapper.toDomain(orm) : null;
  }

  async findByStudio(studioId: string): Promise<Client[]> {
    const orms = await this.em.find(ClientOrmEntity, { studioId });
    return orms.map(ClientMapper.toDomain);
  }

  async findByEmail(email: string): Promise<Client | null> {
    const orm = await this.em.findOne(ClientOrmEntity, { email });
    return orm ? ClientMapper.toDomain(orm) : null;
  }

  async findByEmailAndStudio(email: string, studioId: string): Promise<Client | null> {
    const orm = await this.em.findOne(ClientOrmEntity, { email, studioId });
    return orm ? ClientMapper.toDomain(orm) : null;
  }

  async save(client: Client): Promise<Client> {
    const existing = await this.em.findOne(ClientOrmEntity, { id: client.id });
    if (existing) {
      this.em.assign(existing, ClientMapper.toOrm(client));
      await this.em.flush();
      return ClientMapper.toDomain(existing);
    }
    const orm = ClientMapper.toOrm(client);
    await this.em.persistAndFlush(orm);
    return ClientMapper.toDomain(orm);
  }

  async delete(id: string): Promise<void> {
    const orm = await this.em.findOneOrFail(ClientOrmEntity, { id });
    await this.em.removeAndFlush(orm);
  }
}
