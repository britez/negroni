import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { UserOrmEntity } from '@/users/infrastructure/persistence/entities/user-orm.entity';
import { StudioOrmEntity } from '@/studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'portfolio_item' })
export class PortfolioItemOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => UserOrmEntity)
  artist!: UserOrmEntity;

  @Property()
  artistId!: string;

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @Property()
  studioId!: string;

  @Property()
  imageUrl!: string;

  @Property({ nullable: true })
  style?: string;

  @Property({ type: 'array', nullable: true })
  tags?: string[];

  @Property({ default: false })
  isPublic: boolean = false;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
