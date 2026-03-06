import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ApiProperty } from '@nestjs/swagger';
import { Studio } from '../../studios/entities/studio.entity';

@Entity({ tableName: 'inventory_item' })
export class InventoryItem {
  @ApiProperty()
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => Studio)
  studio!: Studio;

  @ApiProperty({ example: 'Black Ink 1oz' })
  @Property()
  name!: string;

  @ApiProperty({ nullable: true, example: 'ink' })
  @Property({ nullable: true })
  category?: string;

  @ApiProperty({ example: 10 })
  @Property()
  quantity!: number;

  @ApiProperty({ nullable: true, example: 'units' })
  @Property({ nullable: true })
  unit?: string;

  @ApiProperty({ nullable: true, example: 3 })
  @Property({ nullable: true })
  lowStockThreshold?: number;

  @ApiProperty()
  @Property()
  createdAt: Date = new Date();

  @ApiProperty()
  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
