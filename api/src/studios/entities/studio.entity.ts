import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { UserOrmEntity } from '../../users/infrastructure/persistence/entities/user-orm.entity';

export type StudioPlan = 'free' | 'pro' | 'studio' | 'enterprise';

@Entity({ tableName: 'studio' })
export class Studio {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ApiProperty({ example: 'Ink & Soul Tattoo' })
  @Property()
  name!: string;

  @ApiProperty({ example: 'ink-soul-tattoo' })
  @Property({ unique: true })
  slug!: string;

  @ManyToOne(() => UserOrmEntity)
  founder!: UserOrmEntity;

  @ApiProperty({ enum: ['free', 'pro', 'studio', 'enterprise'] })
  @Enum({ items: () => ['free', 'pro', 'studio', 'enterprise'] })
  plan: StudioPlan = 'free';

  @ApiProperty({ nullable: true, example: '+54 11 1234-5678' })
  @Property({ nullable: true })
  phone?: string;

  @ApiProperty({ nullable: true, example: 'Buenos Aires, Argentina' })
  @Property({ nullable: true })
  address?: string;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
