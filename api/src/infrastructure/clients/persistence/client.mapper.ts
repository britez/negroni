import { Client } from '@/domain/clients/client.entity';
import { ClientOrmEntity } from './entities/client-orm.entity';

export class ClientMapper {
  static toDomain(orm: ClientOrmEntity): Client {
    return new Client(
      orm.id,
      orm.studioId,
      orm.fullName,
      orm.email,
      orm.phone,
      orm.medicalNotes,
      orm.tags ?? [],
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: Client): ClientOrmEntity {
    const orm = new ClientOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.fullName = domain.fullName;
    orm.email = domain.email;
    orm.phone = domain.phone;
    orm.medicalNotes = domain.medicalNotes;
    orm.tags = domain.tags;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
