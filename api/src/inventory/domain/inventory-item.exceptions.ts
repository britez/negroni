import { NotFoundException } from '@nestjs/common';

export class InventoryItemNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Inventory item with id "${id}" not found`);
  }
}
