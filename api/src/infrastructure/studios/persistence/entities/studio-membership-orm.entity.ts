import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { StudioOrmEntity } from './studio-orm.entity';
import { UserOrmEntity } from '@/infrastructure/users/persistence/entities/user-orm.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';

export type MembershipStatus = 'pending' | 'active' | 'suspended';

@Entity({ tableName: 'studio_membership' })
export class StudioMembershipOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id' })
  studioId!: string;

  @ManyToOne(() => UserOrmEntity, { mapToPk: true, fieldName: 'user_id' })
  userId!: string;

  @Enum({ items: () => StudioRole })
  role!: StudioRole;

  @Enum({ items: () => ['pending', 'active', 'suspended'] })
  status: MembershipStatus = 'pending';

  @Property({ nullable: true, type: 'decimal' })
  commissionPct?: number;

  @ManyToOne(() => UserOrmEntity, { mapToPk: true, fieldName: 'invited_by_id', nullable: true })
  invitedById?: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
