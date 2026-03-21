import { Inject, Injectable } from '@nestjs/common';
import {
  STUDIO_REPOSITORY,
  IStudioRepository,
} from '@/domain/studios/studio.repository.port';
import {
  STUDIO_AVAILABILITY_REPOSITORY,
  IStudioAvailabilityRepository,
} from '@/domain/studios/studio-availability.repository.port';
import { StudioAvailability } from '@/domain/studios/studio-availability.entity';
import { StudioNotFoundException } from '@/domain/studios/studio.exceptions';

export interface GetStudioAvailabilityInput {
  studioId: string;
}

@Injectable()
export class GetStudioAvailabilityUseCase {
  constructor(
    @Inject(STUDIO_REPOSITORY)
    private readonly studioRepository: IStudioRepository,
    @Inject(STUDIO_AVAILABILITY_REPOSITORY)
    private readonly availabilityRepository: IStudioAvailabilityRepository,
  ) {}

  async execute(input: GetStudioAvailabilityInput): Promise<StudioAvailability | null> {
    const studio = await this.studioRepository.findById(input.studioId);
    if (!studio) {
      throw new StudioNotFoundException(input.studioId);
    }

    return this.availabilityRepository.findByStudio(input.studioId);
  }
}
