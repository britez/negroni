import { ArtistProfile } from '@/domain/artists/artist-profile.entity';
import { ArtistProfileOrmEntity } from './entities/artist-profile-orm.entity';

export class ArtistProfileMapper {
  static toDomain(orm: ArtistProfileOrmEntity): ArtistProfile {
    return new ArtistProfile(
      orm.id,
      orm.userId,
      orm.studioId,
      orm.bio,
      orm.styles ?? [],
      orm.avatarUrl,
      orm.isAvailable,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: ArtistProfile): ArtistProfileOrmEntity {
    const orm = new ArtistProfileOrmEntity();
    orm.id = domain.id;
    orm.userId = domain.userId;
    orm.studioId = domain.studioId;
    orm.bio = domain.bio;
    orm.styles = domain.styles;
    orm.avatarUrl = domain.avatarUrl;
    orm.isAvailable = domain.isAvailable;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
