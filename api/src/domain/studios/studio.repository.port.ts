import { Studio, StudioMembership } from './studio.entity';
import { User } from '@/domain/users/user.entity';

export const STUDIO_REPOSITORY = Symbol('IStudioRepository');
export const STUDIO_MEMBERSHIP_REPOSITORY = Symbol('IStudioMembershipRepository');

export interface IStudioRepository {
  findById(id: string): Promise<Studio | null>;
  findBySlug(slug: string): Promise<Studio | null>;
  save(studio: Studio): Promise<Studio>;
}

export interface IStudioMembershipRepository {
  findByUserAndStudio(userId: string, studioId: string): Promise<StudioMembership | null>;
  findActiveStudiosForUser(userId: string): Promise<Studio[]>;
  save(membership: StudioMembership): Promise<StudioMembership>;
}
