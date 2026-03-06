import { Inject, Injectable } from '@nestjs/common';
import { IStudioRepository, STUDIO_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { Studio } from '@/domain/studios/studio.entity';
import { StudioNotFoundException } from '@/domain/studios/studio.exceptions';

@Injectable()
export class FindStudioByIdUseCase {
  constructor(
    @Inject(STUDIO_REPOSITORY)
    private readonly studioRepository: IStudioRepository,
  ) {}

  async execute(id: string): Promise<Studio> {
    const studio = await this.studioRepository.findById(id);
    if (!studio) throw new StudioNotFoundException(id);
    return studio;
  }
}
