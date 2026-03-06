import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { Studio } from './entities/studio.entity';
import { StudioMembership } from './entities/studio-membership.entity';
import { User } from '../users/entities/user.entity';
import { StudioRole } from '../common/enums/studio-role.enum';

@Injectable()
export class StudiosService {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Studio> {
    const studio = await this.em.findOne(Studio, { id }, { populate: ['founder'] });
    if (!studio) {
      throw new NotFoundException(`Studio ${id} not found`);
    }
    return studio;
  }

  async create(name: string, slug: string, founder: User): Promise<Studio> {
    const existing = await this.em.findOne(Studio, { slug });
    if (existing) {
      throw new ConflictException(`A studio with slug "${slug}" already exists`);
    }

    const now = new Date();
    const studio = this.em.create(Studio, {
      name,
      slug,
      founder,
      plan: 'free',
      createdAt: now,
      updatedAt: now,
    });

    // Founder gets an automatic active membership
    const membership = this.em.create(StudioMembership, {
      studio,
      user: founder,
      role: StudioRole.FOUNDER,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    await this.em.persistAndFlush([studio, membership]);
    return studio;
  }

  async findMembership(
    userId: string,
    studioId: string,
  ): Promise<StudioMembership | null> {
    return this.em.findOne(StudioMembership, {
      user: { id: userId },
      studio: { id: studioId },
    });
  }

  async findActiveStudiosForUser(userId: string): Promise<Studio[]> {
    const memberships = await this.em.find(
      StudioMembership,
      { user: { id: userId }, status: 'active' },
      { populate: ['studio'] },
    );
    return memberships.map((m) => m.studio);
  }
}
