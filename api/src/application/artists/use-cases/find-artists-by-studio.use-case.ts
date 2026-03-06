import { Inject, Injectable } from '@nestjs/common';
import { IArtistProfileRepository, ARTIST_PROFILE_REPOSITORY } from '@/domain/artists/artist-profile.repository.port';
import { ArtistProfile } from '@/domain/artists/artist-profile.entity';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindArtistsByStudioUseCase implements UseCase<string, ArtistProfile[]> {
  constructor(
    @Inject(ARTIST_PROFILE_REPOSITORY)
    private readonly artistProfileRepository: IArtistProfileRepository,
  ) {}

  async execute(studioId: string): Promise<ArtistProfile[]> {
    return this.artistProfileRepository.findByStudio(studioId);
  }
}
