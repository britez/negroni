import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { UserOrmEntity } from '@/users/infrastructure/persistence/entities/user-orm.entity';

export type StudioPlan = 'free' | 'pro' | 'studio' | 'enterprise';

@Entity({ tableName: 'studio' })
export class StudioOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @Property()
  name!: string;

  @Property({ unique: true })
  slug!: string;

  @ManyToOne(() => UserOrmEntity, { mapToPk: true, fieldName: 'founder_id' })
  founderId!: string;

  @Enum({ items: () => ['free', 'pro', 'studio', 'enterprise'] })
  plan: StudioPlan = 'free';

  @Property({ nullable: true })
  phone?: string;

  @Property({ nullable: true })
  address?: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
