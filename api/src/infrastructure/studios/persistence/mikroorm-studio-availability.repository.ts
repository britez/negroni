import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IStudioAvailabilityRepository } from '@/domain/studios/studio-availability.repository.port';
import { StudioAvailability } from '@/domain/studios/studio-availability.entity';
import { StudioAvailabilityOrmEntity } from './entities/studio-availability-orm.entity';
import { StudioAvailabilityMapper } from './studio-availability.mapper';

@Injectable()
export class MikroOrmStudioAvailabilityRepository implements IStudioAvailabilityRepository {
  constructor(private readonly em: EntityManager) {}

  async findByStudio(studioId: string): Promise<StudioAvailability | null> {
    const orm = await this.em.findOne(StudioAvailabilityOrmEntity, { studioId });
    return orm ? StudioAvailabilityMapper.toDomain(orm) : null;
  }

  async save(availability: StudioAvailability): Promise<StudioAvailability> {
    const existing = await this.em.findOne(StudioAvailabilityOrmEntity, { id: availability.id });
    if (existing) {
      this.em.assign(existing, StudioAvailabilityMapper.toOrm(availability));
      await this.em.flush();
      return StudioAvailabilityMapper.toDomain(existing);
    }
    const orm = StudioAvailabilityMapper.toOrm(availability);
    await this.em.persistAndFlush(orm);
    return StudioAvailabilityMapper.toDomain(orm);
  }
}
