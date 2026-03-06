import { Inject, Injectable } from '@nestjs/common';
import { IPortfolioItemRepository, PORTFOLIO_ITEM_REPOSITORY } from '@/domain/portfolio/portfolio-item.repository.port';
import { PortfolioItemNotFoundException } from '@/domain/portfolio/portfolio-item.exceptions';
import { UseCase } from '@/common/domain';

@Injectable()
export class DeletePortfolioItemUseCase implements UseCase<string, void> {
  constructor(
    @Inject(PORTFOLIO_ITEM_REPOSITORY)
    private readonly portfolioItemRepository: IPortfolioItemRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const item = await this.portfolioItemRepository.findById(id);
    if (!item) throw new PortfolioItemNotFoundException(id);
    await this.portfolioItemRepository.delete(id);
  }
}
