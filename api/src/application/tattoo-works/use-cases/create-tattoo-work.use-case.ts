import { Inject, Injectable } from '@nestjs/common';
import {
  ITattooWorkRepository,
  TATTOO_WORK_REPOSITORY,
} from '@/domain/tattoo-works/tattoo-work.repository.port';
import {
  IClientRepository,
  CLIENT_REPOSITORY,
} from '@/domain/clients/client.repository.port';
import {
  IArtistProfileRepository,
  ARTIST_PROFILE_REPOSITORY,
} from '@/domain/artists/artist-profile.repository.port';
import { TattooWork, TattooStyle } from '@/domain/tattoo-works/tattoo-work.entity';
import { ClientNotFoundException } from '@/domain/clients/client.exceptions';
import { ArtistProfileNotFoundException } from '@/domain/artists/artist-profile.exceptions';
import { UseCase } from '@/common/domain';

export interface CreateTattooWorkInput {
  studioId: string;
  clientId: string;
  artistId?: string;
  description: string;
  bodyArea?: string;
  style?: TattooStyle;
  estimatedSessions?: number;
  estimatedBudget?: number;
  notes?: string;
  createdByUserId: string;
}

@Injectable()
export class CreateTattooWorkUseCase
  implements UseCase<CreateTattooWorkInput, TattooWork>
{
  constructor(
    @Inject(TATTOO_WORK_REPOSITORY)
    private readonly tattooWorkRepository: ITattooWorkRepository,
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
    @Inject(ARTIST_PROFILE_REPOSITORY)
    private readonly artistProfileRepository: IArtistProfileRepository,
  ) {}

  async execute(input: CreateTattooWorkInput): Promise<TattooWork> {
    // 1. Validate clientId belongs to studioId
    const client = await this.clientRepository.findById(input.clientId);
    if (!client || client.studioId !== input.studioId) {
      throw new ClientNotFoundException(input.clientId);
    }

    // 2. Resolve artistId
    let resolvedArtistId: string | undefined;

    if (input.artistId) {
      // Validate that the artist profile exists and belongs to this studio
      const artistProfile = await this.artistProfileRepository.findById(input.artistId);
      if (!artistProfile || artistProfile.studioId !== input.studioId) {
        throw new ArtistProfileNotFoundException(input.artistId);
      }
      resolvedArtistId = input.artistId;
    } else {
      // Auto-assign if creator has an artist profile in this studio
      const creatorProfile = await this.artistProfileRepository.findByUserId(
        input.createdByUserId,
      );
      if (creatorProfile && creatorProfile.studioId === input.studioId) {
        resolvedArtistId = creatorProfile.id;
      }
    }

    // 3. Create TattooWork with status 'draft'
    const now = new Date();
    const work = new TattooWork(
      crypto.randomUUID(),
      input.studioId,
      input.clientId,
      resolvedArtistId,
      input.description,
      input.bodyArea,
      input.style,
      input.estimatedSessions,
      input.estimatedBudget,
      input.notes,
      'draft',
      input.createdByUserId,
      now,
      now,
    );

    return this.tattooWorkRepository.save(work);
  }
}
