import { Entity, PrimaryKey, Property, ManyToOne, OneToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { UserOrmEntity } from '../../users/infrastructure/persistence/entities/user-orm.entity';
import { StudioOrmEntity } from '../../studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'artist_profile' })
export class ArtistProfile {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @OneToOne(() => UserOrmEntity)
  user!: UserOrmEntity;

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true, type: 'text' })
  bio?: string;

  @ApiProperty({ type: [String], nullable: true, example: ['blackwork', 'geometric'] })
  @Property({ type: 'array', nullable: true })
  styles?: string[];

  @ApiProperty({ nullable: true })
  @Property({ nullable: true })
  avatarUrl?: string;

  @ApiProperty()
  @Property({ default: true })
  isAvailable: boolean = true;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
