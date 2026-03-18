import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { ITattooWorkRepository } from '@/domain/tattoo-works/tattoo-work.repository.port';
import { TattooWork } from '@/domain/tattoo-works/tattoo-work.entity';
import { TattooWorkOrmEntity } from './entities/tattoo-work-orm.entity';
import { TattooWorkMapper } from './tattoo-work.mapper';

@Injectable()
export class MikroOrmTattooWorkRepository implements ITattooWorkRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<TattooWork | null> {
    const orm = await this.em.findOne(TattooWorkOrmEntity, { id });
    return orm ? TattooWorkMapper.toDomain(orm) : null;
  }

  async findByClient(clientId: string, studioId: string): Promise<TattooWork[]> {
    const orms = await this.em.find(
      TattooWorkOrmEntity,
      { clientId, studioId },
      { orderBy: { createdAt: 'DESC' } },
    );
    return orms.map(TattooWorkMapper.toDomain);
  }

  async save(work: TattooWork): Promise<TattooWork> {
    const existing = await this.em.findOne(TattooWorkOrmEntity, { id: work.id });
    if (existing) {
      this.em.assign(existing, TattooWorkMapper.toOrm(work));
      await this.em.flush();
      return TattooWorkMapper.toDomain(existing);
    }
    const orm = TattooWorkMapper.toOrm(work);
    await this.em.persistAndFlush(orm);
    return TattooWorkMapper.toDomain(orm);
  }
}
