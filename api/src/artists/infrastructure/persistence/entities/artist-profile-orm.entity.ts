import { Entity, PrimaryKey, Property, ManyToOne, OneToOne } from '@mikro-orm/core';
import { UserOrmEntity } from '@/users/infrastructure/persistence/entities/user-orm.entity';
import { StudioOrmEntity } from '@/studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'artist_profile' })
export class ArtistProfileOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @OneToOne(() => UserOrmEntity)
  user!: UserOrmEntity;

  @Property()
  userId!: string;

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @Property()
  studioId!: string;

  @Property({ nullable: true, type: 'text' })
  bio?: string;

  @Property({ type: 'array', nullable: true })
  styles?: string[];

  @Property({ nullable: true })
  avatarUrl?: string;

  @Property({ default: true })
  isAvailable: boolean = true;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
