import { Inject, Injectable } from '@nestjs/common';
import { IInventoryItemRepository, INVENTORY_ITEM_REPOSITORY } from '@/domain/inventory/inventory-item.repository.port';
import { InventoryItem } from '@/domain/inventory/inventory-item.entity';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindInventoryByStudioUseCase implements UseCase<string, InventoryItem[]> {
  constructor(
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly inventoryItemRepository: IInventoryItemRepository,
  ) {}

  async execute(studioId: string): Promise<InventoryItem[]> {
    return this.inventoryItemRepository.findByStudio(studioId);
  }
}
