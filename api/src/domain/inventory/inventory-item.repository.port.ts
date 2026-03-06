import { InventoryItem } from './inventory-item.entity';

export const INVENTORY_ITEM_REPOSITORY = Symbol('IInventoryItemRepository');

export interface IInventoryItemRepository {
  findById(id: string): Promise<InventoryItem | null>;
  findByStudio(studioId: string): Promise<InventoryItem[]>;
  save(item: InventoryItem): Promise<InventoryItem>;
  delete(id: string): Promise<void>;
}
