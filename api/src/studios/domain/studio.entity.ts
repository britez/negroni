import { DomainEntity } from '@/common/domain';
import { StudioRole } from '@/common/enums/studio-role.enum';

export type StudioPlan = 'free' | 'pro' | 'studio' | 'enterprise';
export type MembershipStatus = 'pending' | 'active' | 'suspended';

export class Studio extends DomainEntity {
  constructor(
    id: string,
    public name: string,
    public slug: string,
    public founderId: string,
    public plan: StudioPlan,
    public phone: string | undefined,
    public address: string | undefined,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}

export class StudioMembership extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public userId: string,
    public role: StudioRole,
    public status: MembershipStatus,
    public commissionPct: number | undefined,
    public invitedById: string | undefined,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
