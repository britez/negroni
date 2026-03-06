import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { Studio } from '../../studios/entities/studio.entity';
import { User } from '../../users/entities/user.entity';
import { Client } from '../../clients/entities/client.entity';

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

  @ManyToOne(() => Studio)
  studio!: Studio;

  @ManyToOne(() => User)
  artist!: User;

  @ManyToOne(() => Client)
  client!: Client;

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
