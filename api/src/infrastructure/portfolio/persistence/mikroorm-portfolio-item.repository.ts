import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IPortfolioItemRepository } from '@/domain/portfolio/portfolio-item.repository.port';
import { PortfolioItem } from '@/domain/portfolio/portfolio-item.entity';
import { PortfolioItemOrmEntity } from './entities/portfolio-item-orm.entity';
import { PortfolioItemMapper } from './portfolio-item.mapper';

@Injectable()
export class MikroOrmPortfolioItemRepository implements IPortfolioItemRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<PortfolioItem | null> {
    const orm = await this.em.findOne(PortfolioItemOrmEntity, { id });
    return orm ? PortfolioItemMapper.toDomain(orm) : null;
  }

  async findByArtist(artistId: string): Promise<PortfolioItem[]> {
    const orms = await this.em.find(PortfolioItemOrmEntity, { artistId });
    return orms.map(PortfolioItemMapper.toDomain);
  }

  async findByStudio(studioId: string): Promise<PortfolioItem[]> {
    const orms = await this.em.find(PortfolioItemOrmEntity, { studioId });
    return orms.map(PortfolioItemMapper.toDomain);
  }

  async save(item: PortfolioItem): Promise<PortfolioItem> {
    const existing = await this.em.findOne(PortfolioItemOrmEntity, { id: item.id });
    if (existing) {
      this.em.assign(existing, PortfolioItemMapper.toOrm(item));
      await this.em.flush();
      return PortfolioItemMapper.toDomain(existing);
    }
    const orm = PortfolioItemMapper.toOrm(item);
    await this.em.persistAndFlush(orm);
    return PortfolioItemMapper.toDomain(orm);
  }

  async delete(id: string): Promise<void> {
    const orm = await this.em.findOneOrFail(PortfolioItemOrmEntity, { id });
    await this.em.removeAndFlush(orm);
  }
}
