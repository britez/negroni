import { Inject, Injectable } from '@nestjs/common';
import { IArtistProfileRepository, ARTIST_PROFILE_REPOSITORY } from '@/domain/artists/artist-profile.repository.port';
import { ArtistProfile } from '@/domain/artists/artist-profile.entity';
import { ArtistProfileNotFoundException } from '@/domain/artists/artist-profile.exceptions';
import { UseCase } from '@/common/domain';

export interface UpdateArtistProfileInput {
  id: string;
  bio?: string;
  styles?: string[];
  avatarUrl?: string;
  isAvailable?: boolean;
}

@Injectable()
export class UpdateArtistProfileUseCase implements UseCase<UpdateArtistProfileInput, ArtistProfile> {
  constructor(
    @Inject(ARTIST_PROFILE_REPOSITORY)
    private readonly artistProfileRepository: IArtistProfileRepository,
  ) {}

  async execute(input: UpdateArtistProfileInput): Promise<ArtistProfile> {
    const profile = await this.artistProfileRepository.findById(input.id);
    if (!profile) throw new ArtistProfileNotFoundException(input.id);

    if (input.bio !== undefined) profile.bio = input.bio;
    if (input.styles !== undefined) profile.styles = input.styles;
    if (input.avatarUrl !== undefined) profile.avatarUrl = input.avatarUrl;
    if (input.isAvailable !== undefined) profile.isAvailable = input.isAvailable;
    profile.updatedAt = new Date();

    return this.artistProfileRepository.save(profile);
  }
}
