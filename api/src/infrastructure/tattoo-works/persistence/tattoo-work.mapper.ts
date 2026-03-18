import { TattooWork, TattooStyle, TattooWorkStatus } from '@/domain/tattoo-works/tattoo-work.entity';
import { TattooWorkOrmEntity } from './entities/tattoo-work-orm.entity';

export class TattooWorkMapper {
  static toDomain(orm: TattooWorkOrmEntity): TattooWork {
    return new TattooWork(
      orm.id,
      orm.studioId,
      orm.clientId,
      orm.artistId,
      orm.description,
      orm.bodyArea,
      orm.style as TattooStyle | undefined,
      orm.estimatedSessions,
      orm.estimatedBudget !== undefined ? Number(orm.estimatedBudget) : undefined,
      orm.notes,
      orm.status as TattooWorkStatus,
      orm.createdByUserId,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: TattooWork): TattooWorkOrmEntity {
    const orm = new TattooWorkOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.clientId = domain.clientId;
    orm.artistId = domain.artistId;
    orm.description = domain.description;
    orm.bodyArea = domain.bodyArea;
    orm.style = domain.style;
    orm.estimatedSessions = domain.estimatedSessions;
    orm.estimatedBudget = domain.estimatedBudget;
    orm.notes = domain.notes;
    orm.status = domain.status;
    orm.createdByUserId = domain.createdByUserId;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
