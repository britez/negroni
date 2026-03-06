import { Inject, Injectable } from '@nestjs/common';
import { IInventoryItemRepository, INVENTORY_ITEM_REPOSITORY } from '@/domain/inventory/inventory-item.repository.port';
import { InventoryItem } from '@/domain/inventory/inventory-item.entity';
import { InventoryItemNotFoundException } from '@/domain/inventory/inventory-item.exceptions';
import { UseCase } from '@/common/domain';

export interface UpdateInventoryItemInput {
  id: string;
  name?: string;
  category?: string;
  quantity?: number;
  unit?: string;
  lowStockThreshold?: number;
}

@Injectable()
export class UpdateInventoryItemUseCase implements UseCase<UpdateInventoryItemInput, InventoryItem> {
  constructor(
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly inventoryItemRepository: IInventoryItemRepository,
  ) {}

  async execute(input: UpdateInventoryItemInput): Promise<InventoryItem> {
    const item = await this.inventoryItemRepository.findById(input.id);
    if (!item) throw new InventoryItemNotFoundException(input.id);

    if (input.name !== undefined) item.name = input.name;
    if (input.category !== undefined) item.category = input.category;
    if (input.quantity !== undefined) item.quantity = input.quantity;
    if (input.unit !== undefined) item.unit = input.unit;
    if (input.lowStockThreshold !== undefined) item.lowStockThreshold = input.lowStockThreshold;
    item.updatedAt = new Date();

    return this.inventoryItemRepository.save(item);
  }
}
