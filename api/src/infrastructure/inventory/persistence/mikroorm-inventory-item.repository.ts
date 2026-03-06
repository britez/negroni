import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IInventoryItemRepository } from '@/domain/inventory/inventory-item.repository.port';
import { InventoryItem } from '@/domain/inventory/inventory-item.entity';
import { InventoryItemOrmEntity } from './entities/inventory-item-orm.entity';
import { InventoryItemMapper } from './inventory-item.mapper';

@Injectable()
export class MikroOrmInventoryItemRepository implements IInventoryItemRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<InventoryItem | null> {
    const orm = await this.em.findOne(InventoryItemOrmEntity, { id });
    return orm ? InventoryItemMapper.toDomain(orm) : null;
  }

  async findByStudio(studioId: string): Promise<InventoryItem[]> {
    const orms = await this.em.find(InventoryItemOrmEntity, { studioId });
    return orms.map(InventoryItemMapper.toDomain);
  }

  async save(item: InventoryItem): Promise<InventoryItem> {
    const existing = await this.em.findOne(InventoryItemOrmEntity, { id: item.id });
    if (existing) {
      this.em.assign(existing, InventoryItemMapper.toOrm(item));
      await this.em.flush();
      return InventoryItemMapper.toDomain(existing);
    }
    const orm = InventoryItemMapper.toOrm(item);
    await this.em.persistAndFlush(orm);
    return InventoryItemMapper.toDomain(orm);
  }

  async delete(id: string): Promise<void> {
    const orm = await this.em.findOneOrFail(InventoryItemOrmEntity, { id });
    await this.em.removeAndFlush(orm);
  }
}
