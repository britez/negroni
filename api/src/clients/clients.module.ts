import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Client } from './entities/client.entity';

@Module({
  imports: [MikroOrmModule.forFeature([Client])],
  exports: [MikroOrmModule],
})
export class ClientsModule {}
