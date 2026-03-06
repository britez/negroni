import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { StudioOrmEntity } from '../../studios/infrastructure/persistence/entities/studio-orm.entity';
import { UserOrmEntity } from '../../users/infrastructure/persistence/entities/user-orm.entity';
import { ClientOrmEntity } from '../../clients/infrastructure/persistence/entities/client-orm.entity';

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity({ tableName: 'appointment' })
export class Appointment {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @ManyToOne(() => UserOrmEntity)
  artist!: UserOrmEntity;

  @ManyToOne(() => ClientOrmEntity)
  client!: ClientOrmEntity;

  @ApiProperty()
  @Property()
  scheduledAt!: Date;

  @ApiProperty()
  @Property()
  durationMin!: number;

  @ApiProperty({ enum: AppointmentStatus })
  @Enum(() => AppointmentStatus)
  status: AppointmentStatus = AppointmentStatus.PENDING;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true, type: 'decimal' })
  depositAmount?: number;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true, type: 'decimal' })
  totalAmount?: number;

  @ApiProperty({ nullable: true })
  @Property({ nullable: true, type: 'text' })
  notes?: string;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
