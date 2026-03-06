import { DomainEntity } from '@/common/domain';

export class InventoryItem extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public name: string,
    public category: string | undefined,
    public quantity: number,
    public unit: string | undefined,
    public lowStockThreshold: number | undefined,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
