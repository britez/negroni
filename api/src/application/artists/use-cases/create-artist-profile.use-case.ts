import { Inject, Injectable } from '@nestjs/common';
import { IArtistProfileRepository, ARTIST_PROFILE_REPOSITORY } from '@/domain/artists/artist-profile.repository.port';
import { ArtistProfile } from '@/domain/artists/artist-profile.entity';
import { UseCase } from '@/common/domain';

export interface CreateArtistProfileInput {
  userId: string;
  studioId: string;
  bio?: string;
  styles?: string[];
  avatarUrl?: string;
}

@Injectable()
export class CreateArtistProfileUseCase implements UseCase<CreateArtistProfileInput, ArtistProfile> {
  constructor(
    @Inject(ARTIST_PROFILE_REPOSITORY)
    private readonly artistProfileRepository: IArtistProfileRepository,
  ) {}

  async execute(input: CreateArtistProfileInput): Promise<ArtistProfile> {
    const now = new Date();
    const profile = new ArtistProfile(
      crypto.randomUUID(),
      input.userId,
      input.studioId,
      input.bio,
      input.styles ?? [],
      input.avatarUrl,
      true,
      now,
      now,
    );
    return this.artistProfileRepository.save(profile);
  }
}
