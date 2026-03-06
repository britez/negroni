import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { UserOrmEntity } from '../../users/infrastructure/persistence/entities/user-orm.entity';
import { Studio } from './studio.entity';
import { StudioRole } from '../../common/enums/studio-role.enum';

export type MembershipStatus = 'pending' | 'active' | 'suspended';

@Entity({ tableName: 'studio_membership' })
export class StudioMembership {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => Studio)
  studio!: Studio;

  @ManyToOne(() => UserOrmEntity)
  user!: UserOrmEntity;

  @ApiProperty({ enum: StudioRole })
  @Enum({ items: () => StudioRole })
  role!: StudioRole;

  @ApiProperty({ enum: ['pending', 'active', 'suspended'] })
  @Enum({ items: () => ['pending', 'active', 'suspended'] })
  status: MembershipStatus = 'pending';

  @ApiProperty({ nullable: true, example: 30 })
  @Property({ nullable: true, type: 'decimal' })
  commissionPct?: number;

  @ManyToOne(() => UserOrmEntity, { nullable: true })
  invitedBy?: UserOrmEntity;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
