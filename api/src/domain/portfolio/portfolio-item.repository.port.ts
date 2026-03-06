import { PortfolioItem } from './portfolio-item.entity';

export const PORTFOLIO_ITEM_REPOSITORY = Symbol('IPortfolioItemRepository');

export interface IPortfolioItemRepository {
  findById(id: string): Promise<PortfolioItem | null>;
  findByArtist(artistId: string): Promise<PortfolioItem[]>;
  findByStudio(studioId: string): Promise<PortfolioItem[]>;
  save(item: PortfolioItem): Promise<PortfolioItem>;
  delete(id: string): Promise<void>;
}
