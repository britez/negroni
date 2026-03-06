import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { StudioOrmEntity } from '@/studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'inventory_item' })
export class InventoryItemOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id' })
  studioId!: string;

  @Property()
  name!: string;

  @Property({ nullable: true })
  category?: string;

  @Property()
  quantity!: number;

  @Property({ nullable: true })
  unit?: string;

  @Property({ nullable: true })
  lowStockThreshold?: number;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
