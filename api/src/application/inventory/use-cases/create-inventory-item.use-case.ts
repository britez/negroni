import { Inject, Injectable } from '@nestjs/common';
import { IInventoryItemRepository, INVENTORY_ITEM_REPOSITORY } from '@/domain/inventory/inventory-item.repository.port';
import { InventoryItem } from '@/domain/inventory/inventory-item.entity';
import { UseCase } from '@/common/domain';

export interface CreateInventoryItemInput {
  studioId: string;
  name: string;
  category?: string;
  quantity: number;
  unit?: string;
  lowStockThreshold?: number;
}

@Injectable()
export class CreateInventoryItemUseCase implements UseCase<CreateInventoryItemInput, InventoryItem> {
  constructor(
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly inventoryItemRepository: IInventoryItemRepository,
  ) {}

  async execute(input: CreateInventoryItemInput): Promise<InventoryItem> {
    const now = new Date();
    const item = new InventoryItem(
      crypto.randomUUID(),
      input.studioId,
      input.name,
      input.category,
      input.quantity,
      input.unit,
      input.lowStockThreshold,
      now,
      now,
    );
    return this.inventoryItemRepository.save(item);
  }
}
