import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PortfolioItemOrmEntity } from './infrastructure/persistence/entities/portfolio-item-orm.entity';
import { MikroOrmPortfolioItemRepository } from './infrastructure/persistence/mikroorm-portfolio-item.repository';
import { PortfolioController } from './infrastructure/http/portfolio.controller';
import { PORTFOLIO_ITEM_REPOSITORY } from './domain/portfolio-item.repository.port';
import { CreatePortfolioItemUseCase } from './application/use-cases/create-portfolio-item.use-case';
import { FindPortfolioByStudioUseCase } from './application/use-cases/find-portfolio-by-studio.use-case';
import { DeletePortfolioItemUseCase } from './application/use-cases/delete-portfolio-item.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([PortfolioItemOrmEntity])],
  controllers: [PortfolioController],
  providers: [
    { provide: PORTFOLIO_ITEM_REPOSITORY, useClass: MikroOrmPortfolioItemRepository },
    CreatePortfolioItemUseCase,
    FindPortfolioByStudioUseCase,
    DeletePortfolioItemUseCase,
  ],
})
export class PortfolioModule {}
