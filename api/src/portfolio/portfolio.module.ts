import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PortfolioItem } from './entities/portfolio-item.entity';

@Module({
  imports: [MikroOrmModule.forFeature([PortfolioItem])],
  exports: [MikroOrmModule],
})
export class PortfolioModule {}
