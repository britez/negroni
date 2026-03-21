import { StudioAvailability } from '@/domain/studios/studio-availability.entity';
import { StudioAvailabilityOrmEntity } from './entities/studio-availability-orm.entity';

export class StudioAvailabilityMapper {
  static toDomain(orm: StudioAvailabilityOrmEntity): StudioAvailability {
    return new StudioAvailability(
      orm.id,
      orm.studioId,
      orm.schedule,
      orm.defaultBlockMin,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: StudioAvailability): StudioAvailabilityOrmEntity {
    const orm = new StudioAvailabilityOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.schedule = domain.schedule;
    orm.defaultBlockMin = domain.defaultBlockMin;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
