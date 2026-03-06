import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { InventoryItem } from './entities/inventory-item.entity';

@Module({
  imports: [MikroOrmModule.forFeature([InventoryItem])],
  exports: [MikroOrmModule],
})
export class InventoryModule {}
