import { PortfolioItem } from '@/domain/portfolio/portfolio-item.entity';
import { PortfolioItemOrmEntity } from './entities/portfolio-item-orm.entity';

export class PortfolioItemMapper {
  static toDomain(orm: PortfolioItemOrmEntity): PortfolioItem {
    return new PortfolioItem(
      orm.id,
      orm.artistId,
      orm.studioId,
      orm.imageUrl,
      orm.style,
      orm.tags ?? [],
      orm.isPublic,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: PortfolioItem): PortfolioItemOrmEntity {
    const orm = new PortfolioItemOrmEntity();
    orm.id = domain.id;
    orm.artistId = domain.artistId;
    orm.studioId = domain.studioId;
    orm.imageUrl = domain.imageUrl;
    orm.style = domain.style;
    orm.tags = domain.tags;
    orm.isPublic = domain.isPublic;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
