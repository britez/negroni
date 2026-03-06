import { Inject, Injectable } from '@nestjs/common';
import { IPortfolioItemRepository, PORTFOLIO_ITEM_REPOSITORY } from '@/domain/portfolio/portfolio-item.repository.port';
import { PortfolioItem } from '@/domain/portfolio/portfolio-item.entity';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindPortfolioByStudioUseCase implements UseCase<string, PortfolioItem[]> {
  constructor(
    @Inject(PORTFOLIO_ITEM_REPOSITORY)
    private readonly portfolioItemRepository: IPortfolioItemRepository,
  ) {}

  async execute(studioId: string): Promise<PortfolioItem[]> {
    return this.portfolioItemRepository.findByStudio(studioId);
  }
}
