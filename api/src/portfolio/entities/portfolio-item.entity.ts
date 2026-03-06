import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { UserOrmEntity } from '../../users/infrastructure/persistence/entities/user-orm.entity';
import { Studio } from '../../studios/entities/studio.entity';

@Entity({ tableName: 'portfolio_item' })
export class PortfolioItem {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => UserOrmEntity)
  artist!: UserOrmEntity;

  @ManyToOne(() => Studio)
  studio!: Studio;

  @ApiProperty()
  @Property()
  imageUrl!: string;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true })
  style?: string;

  @ApiProperty({ type: [String], nullable: true })
  @Property({ type: 'array', nullable: true })
  tags?: string[];

  @ApiProperty({ default: false })
  @Property({ default: false })
  isPublic: boolean = false;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
