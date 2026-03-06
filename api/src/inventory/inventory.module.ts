import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { InventoryItemOrmEntity } from './infrastructure/persistence/entities/inventory-item-orm.entity';
import { MikroOrmInventoryItemRepository } from './infrastructure/persistence/mikroorm-inventory-item.repository';
import { InventoryController } from './infrastructure/http/inventory.controller';
import { INVENTORY_ITEM_REPOSITORY } from './domain/inventory-item.repository.port';
import { CreateInventoryItemUseCase } from './application/use-cases/create-inventory-item.use-case';
import { FindInventoryByStudioUseCase } from './application/use-cases/find-inventory-by-studio.use-case';
import { UpdateInventoryItemUseCase } from './application/use-cases/update-inventory-item.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([InventoryItemOrmEntity])],
  controllers: [InventoryController],
  providers: [
    { provide: INVENTORY_ITEM_REPOSITORY, useClass: MikroOrmInventoryItemRepository },
    CreateInventoryItemUseCase,
    FindInventoryByStudioUseCase,
    UpdateInventoryItemUseCase,
  ],
})
export class InventoryModule {}
