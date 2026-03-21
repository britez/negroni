import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { StudioOrmEntity } from './studio-orm.entity';
import { DaySchedule, DayOfWeek } from '@/domain/studios/studio-availability.entity';

@Entity({ tableName: 'studio_availability' })
export class StudioAvailabilityOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id', unique: true })
  studioId!: string;

  @Property({ type: 'json' })
  schedule!: Record<DayOfWeek, DaySchedule>;

  @Property()
  defaultBlockMin!: number;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
