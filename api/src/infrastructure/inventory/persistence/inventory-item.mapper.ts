import { InventoryItem } from '@/domain/inventory/inventory-item.entity';
import { InventoryItemOrmEntity } from './entities/inventory-item-orm.entity';

export class InventoryItemMapper {
  static toDomain(orm: InventoryItemOrmEntity): InventoryItem {
    return new InventoryItem(
      orm.id,
      orm.studioId,
      orm.name,
      orm.category,
      orm.quantity,
      orm.unit,
      orm.lowStockThreshold,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: InventoryItem): InventoryItemOrmEntity {
    const orm = new InventoryItemOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.name = domain.name;
    orm.category = domain.category;
    orm.quantity = domain.quantity;
    orm.unit = domain.unit;
    orm.lowStockThreshold = domain.lowStockThreshold;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
