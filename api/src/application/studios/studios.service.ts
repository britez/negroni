import { Inject, Injectable } from '@nestjs/common';
import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { User } from '@/domain/users/user.entity';
import {
  IStudioRepository,
  IStudioMembershipRepository,
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { CreateStudioUseCase } from '@/application/studios/use-cases/create-studio.use-case';
import { FindStudiosForUserUseCase } from '@/application/studios/use-cases/find-studios-for-user.use-case';
import { FindStudioByIdUseCase } from '@/application/studios/use-cases/find-studio-by-id.use-case';

// TODO(Commit 10): Remove this thin facade once AuthService injects use cases / ports directly.
@Injectable()
export class StudiosService {
  constructor(
    private readonly createStudioUseCase: CreateStudioUseCase,
    private readonly findStudiosForUserUseCase: FindStudiosForUserUseCase,
    private readonly findStudioByIdUseCase: FindStudioByIdUseCase,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
  ) {}

  async create(name: string, slug: string, founder: User): Promise<Studio> {
    return this.createStudioUseCase.execute({ name, slug, founder });
  }

  async findById(id: string): Promise<Studio> {
    return this.findStudioByIdUseCase.execute(id);
  }

  async findActiveStudiosForUser(userId: string): Promise<Studio[]> {
    return this.findStudiosForUserUseCase.execute(userId);
  }

  async findMembership(userId: string, studioId: string): Promise<StudioMembership | null> {
    return this.membershipRepository.findByUserAndStudio(userId, studioId);
  }
}
