import { Inject, Injectable } from '@nestjs/common';
import { IStudioMembershipRepository, STUDIO_MEMBERSHIP_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { Studio } from '@/domain/studios/studio.entity';

@Injectable()
export class FindStudiosForUserUseCase {
  constructor(
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
  ) {}

  async execute(userId: string): Promise<Studio[]> {
    return this.membershipRepository.findActiveStudiosForUser(userId);
  }
}
