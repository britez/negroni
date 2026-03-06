import { DomainEntity } from '@/common/domain';

export class PortfolioItem extends DomainEntity {
  constructor(
    id: string,
    public artistId: string,
    public studioId: string,
    public imageUrl: string,
    public style: string | undefined,
    public tags: string[],
    public isPublic: boolean,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
