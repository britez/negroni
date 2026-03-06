import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { StudioOrmEntity } from '@/infrastructure/studios/persistence/entities/studio-orm.entity';
import { UserOrmEntity } from '@/infrastructure/users/persistence/entities/user-orm.entity';
import { ClientOrmEntity } from '@/infrastructure/clients/persistence/entities/client-orm.entity';

export type AppointmentStatusORM =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

@Entity({ tableName: 'appointment' })
export class AppointmentOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id' })
  studioId!: string;

  @ManyToOne(() => UserOrmEntity, { mapToPk: true, fieldName: 'artist_id' })
  artistId!: string;

  @ManyToOne(() => ClientOrmEntity, { mapToPk: true, fieldName: 'client_id' })
  clientId!: string;

  @Property()
  scheduledAt!: Date;

  @Property()
  durationMin!: number;

  @Enum({ items: () => ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'] })
  status: AppointmentStatusORM = 'pending';

  @Property({ nullable: true, type: 'decimal' })
  depositAmount?: number;

  @Property({ nullable: true, type: 'decimal' })
  totalAmount?: number;

  @Property({ nullable: true, type: 'text' })
  notes?: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
