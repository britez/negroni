import { Inject, Injectable } from '@nestjs/common';
import { IPortfolioItemRepository, PORTFOLIO_ITEM_REPOSITORY } from '@/domain/portfolio/portfolio-item.repository.port';
import { PortfolioItem } from '@/domain/portfolio/portfolio-item.entity';
import { UseCase } from '@/common/domain';

export interface CreatePortfolioItemInput {
  artistId: string;
  studioId: string;
  imageUrl: string;
  style?: string;
  tags?: string[];
  isPublic?: boolean;
}

@Injectable()
export class CreatePortfolioItemUseCase implements UseCase<CreatePortfolioItemInput, PortfolioItem> {
  constructor(
    @Inject(PORTFOLIO_ITEM_REPOSITORY)
    private readonly portfolioItemRepository: IPortfolioItemRepository,
  ) {}

  async execute(input: CreatePortfolioItemInput): Promise<PortfolioItem> {
    const now = new Date();
    const item = new PortfolioItem(
      crypto.randomUUID(),
      input.artistId,
      input.studioId,
      input.imageUrl,
      input.style,
      input.tags ?? [],
      input.isPublic ?? false,
      now,
      now,
    );
    return this.portfolioItemRepository.save(item);
  }
}
