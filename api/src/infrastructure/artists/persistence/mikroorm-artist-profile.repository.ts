import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IArtistProfileRepository } from '@/domain/artists/artist-profile.repository.port';
import { ArtistProfile } from '@/domain/artists/artist-profile.entity';
import { ArtistProfileOrmEntity } from './entities/artist-profile-orm.entity';
import { ArtistProfileMapper } from './artist-profile.mapper';

@Injectable()
export class MikroOrmArtistProfileRepository implements IArtistProfileRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<ArtistProfile | null> {
    const orm = await this.em.findOne(ArtistProfileOrmEntity, { id });
    return orm ? ArtistProfileMapper.toDomain(orm) : null;
  }

  async findByUserId(userId: string): Promise<ArtistProfile | null> {
    const orm = await this.em.findOne(ArtistProfileOrmEntity, { userId });
    return orm ? ArtistProfileMapper.toDomain(orm) : null;
  }

  async findByStudio(studioId: string): Promise<ArtistProfile[]> {
    const orms = await this.em.find(ArtistProfileOrmEntity, { studioId });
    return orms.map(ArtistProfileMapper.toDomain);
  }

  async save(profile: ArtistProfile): Promise<ArtistProfile> {
    const existing = await this.em.findOne(ArtistProfileOrmEntity, { id: profile.id });
    if (existing) {
      this.em.assign(existing, ArtistProfileMapper.toOrm(profile));
      await this.em.flush();
      return ArtistProfileMapper.toDomain(existing);
    }
    const orm = ArtistProfileMapper.toOrm(profile);
    await this.em.persistAndFlush(orm);
    return ArtistProfileMapper.toDomain(orm);
  }
}
