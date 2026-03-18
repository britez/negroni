import { Inject, Injectable } from '@nestjs/common';
import {
  ITattooWorkRepository,
  TATTOO_WORK_REPOSITORY,
} from '@/domain/tattoo-works/tattoo-work.repository.port';
import { TattooWork } from '@/domain/tattoo-works/tattoo-work.entity';
import { UseCase } from '@/common/domain';

export interface FindTattooWorksByClientInput {
  clientId: string;
  studioId: string;
}

@Injectable()
export class FindTattooWorksByClientUseCase
  implements UseCase<FindTattooWorksByClientInput, TattooWork[]>
{
  constructor(
    @Inject(TATTOO_WORK_REPOSITORY)
    private readonly tattooWorkRepository: ITattooWorkRepository,
  ) {}

  async execute(input: FindTattooWorksByClientInput): Promise<TattooWork[]> {
    return this.tattooWorkRepository.findByClient(input.clientId, input.studioId);
  }
}
