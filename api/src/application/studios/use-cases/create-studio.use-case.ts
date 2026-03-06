import { Inject, Injectable } from '@nestjs/common';
import {
  IStudioRepository,
  IStudioMembershipRepository,
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { User } from '@/domain/users/user.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';

export interface CreateStudioInput {
  name: string;
  slug: string;
  founder: User;
}

@Injectable()
export class CreateStudioUseCase {
  constructor(
    @Inject(STUDIO_REPOSITORY)
    private readonly studioRepository: IStudioRepository,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
  ) {}

  async execute(input: CreateStudioInput): Promise<Studio> {
    const existing = await this.studioRepository.findBySlug(input.slug);
    if (existing) throw new StudioSlugAlreadyExistsException(input.slug);

    const now = new Date();
    const studio = new Studio(
      crypto.randomUUID(),
      input.name,
      input.slug,
      input.founder.id,
      'free',
      undefined,
      undefined,
      now,
      now,
    );
    await this.studioRepository.save(studio);

    const membership = new StudioMembership(
      crypto.randomUUID(),
      studio.id,
      input.founder.id,
      StudioRole.FOUNDER,
      'active',
      undefined,
      undefined,
      now,
      now,
    );
    await this.membershipRepository.save(membership);

    return studio;
  }
}
