import { DomainEntity } from '@/common/domain';

export class ArtistProfile extends DomainEntity {
  constructor(
    id: string,
    public userId: string,
    public studioId: string,
    public bio: string | undefined,
    public styles: string[],
    public avatarUrl: string | undefined,
    public isAvailable: boolean,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
