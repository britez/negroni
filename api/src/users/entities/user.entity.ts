import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { Exclude } from 'class-transformer';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';

@Entity({ tableName: 'user' })
export class User {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ApiProperty({ example: 'maria@inkstudio.ar' })
  @Property({ unique: true })
  email!: string;

  @ApiHideProperty()
  @Exclude()
  @Property()
  password!: string;

  @ApiProperty({ example: 'María García' })
  @Property()
  fullName!: string;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
