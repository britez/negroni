import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IStudioRepository, IStudioMembershipRepository } from '@/domain/studios/studio.repository.port';
import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { StudioOrmEntity } from './entities/studio-orm.entity';
import { StudioMembershipOrmEntity } from './entities/studio-membership-orm.entity';
import { StudioMapper, StudioMembershipMapper } from './studio.mapper';

@Injectable()
export class MikroOrmStudioRepository implements IStudioRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Studio | null> {
    const orm = await this.em.findOne(StudioOrmEntity, { id });
    return orm ? StudioMapper.toDomain(orm) : null;
  }

  async findBySlug(slug: string): Promise<Studio | null> {
    const orm = await this.em.findOne(StudioOrmEntity, { slug });
    return orm ? StudioMapper.toDomain(orm) : null;
  }

  async save(studio: Studio): Promise<Studio> {
    const existing = await this.em.findOne(StudioOrmEntity, { id: studio.id });
    if (existing) {
      this.em.assign(existing, StudioMapper.toOrm(studio));
      await this.em.flush();
      return StudioMapper.toDomain(existing);
    }
    const orm = StudioMapper.toOrm(studio);
    await this.em.persistAndFlush(orm);
    return StudioMapper.toDomain(orm);
  }
}

@Injectable()
export class MikroOrmStudioMembershipRepository implements IStudioMembershipRepository {
  constructor(private readonly em: EntityManager) {}

  async findByUserAndStudio(userId: string, studioId: string): Promise<StudioMembership | null> {
    const orm = await this.em.findOne(StudioMembershipOrmEntity, { userId, studioId });
    return orm ? StudioMembershipMapper.toDomain(orm) : null;
  }

  async findActiveStudiosForUser(userId: string): Promise<Studio[]> {
    const memberships = await this.em.find(
      StudioMembershipOrmEntity,
      { userId, status: 'active' },
    );
    const studioIds = memberships.map((m) => m.studioId);
    const studios = await this.em.find(StudioOrmEntity, { id: { $in: studioIds } });
    return studios.map(StudioMapper.toDomain);
  }

  async save(membership: StudioMembership): Promise<StudioMembership> {
    const existing = await this.em.findOne(StudioMembershipOrmEntity, { id: membership.id });
    if (existing) {
      this.em.assign(existing, StudioMembershipMapper.toOrm(membership));
      await this.em.flush();
      return StudioMembershipMapper.toDomain(existing);
    }
    const orm = StudioMembershipMapper.toOrm(membership);
    await this.em.persistAndFlush(orm);
    return StudioMembershipMapper.toDomain(orm);
  }
}
