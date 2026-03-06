import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { StudioOrmEntity } from '../../studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'client' })
export class Client {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @ApiProperty({ example: 'Carlos Rodríguez' })
  @Property()
  fullName!: string;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true, unique: true })
  email?: string;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true })
  phone?: string;

  @ApiProperty({ nullable: true, description: 'Sensitive medical info — founder/artist only' })
  @Property({ nullable: true, type: 'text' })
  medicalNotes?: string;

  @ApiProperty({ type: [String], nullable: true })
  @Property({ type: 'array', nullable: true })
  tags?: string[];

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
