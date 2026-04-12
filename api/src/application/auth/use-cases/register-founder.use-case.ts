import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { IUserRepository, USER_REPOSITORY } from '@/domain/users/user.repository.port';
import {
  IStudioRepository,
  IStudioMembershipRepository,
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { User } from '@/domain/users/user.entity';
import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { UserAlreadyExistsException } from '@/domain/users/user.exceptions';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { AppConfig } from '@/config/configuration';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { UseCase } from '@/common/domain';
import { AuthTokens, issueAuthTokens } from '../issue-auth-tokens.helper';

export interface RegisterFounderInput {
  email: string;
  password: string;
  fullName: string;
  studioName: string;
  studioSlug: string;
}

@Injectable()
export class RegisterFounderUseCase
  implements UseCase<RegisterFounderInput, AuthTokens>
{
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(STUDIO_REPOSITORY)
    private readonly studioRepository: IStudioRepository,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<AppConfig>,
  ) {}

  async execute(input: RegisterFounderInput): Promise<AuthTokens> {
    await this.assertEmailAvailable(input.email);
    const user = await this.createUser(input.email, input.password, input.fullName);
    const studio = await this.createStudioWithFallback(input.studioName, input.studioSlug, user);
    await this.createFounderMembership(studio.id, user.id);
    return issueAuthTokens(user, studio.id, StudioRole.FOUNDER, this.jwtService, this.config);
  }

  private async assertEmailAvailable(email: string): Promise<void> {
    const existing = await this.userRepository.findByEmail(email);
    if (existing) throw new UserAlreadyExistsException(email);
  }

  private async createUser(email: string, password: string, fullName: string): Promise<User> {
    const now = new Date();
    const hashed = await bcrypt.hash(password, 12);
    return this.userRepository.save(
      new User(crypto.randomUUID(), email, hashed, fullName, now, now),
    );
  }

  private async createStudioWithFallback(
    studioName: string,
    studioSlug: string,
    founder: User,
  ): Promise<Studio> {
    const now = new Date();
    for (let attempt = 1; attempt <= 5; attempt++) {
      const slug = attempt === 1 ? studioSlug : `${studioSlug}-${attempt}`;
      const slugTaken = await this.studioRepository.findBySlug(slug);
      if (!slugTaken) {
        return this.studioRepository.save(
          new Studio(crypto.randomUUID(), studioName, slug, founder.id, 'free', undefined, undefined, now, now),
        );
      }
      if (attempt === 5) throw new StudioSlugAlreadyExistsException(slug);
    }
    /* istanbul ignore next */
    throw new StudioSlugAlreadyExistsException(studioSlug);
  }

  private async createFounderMembership(studioId: string, userId: string): Promise<void> {
    const now = new Date();
    await this.membershipRepository.save(
      new StudioMembership(crypto.randomUUID(), studioId, userId, StudioRole.FOUNDER, 'active', undefined, undefined, now, now),
    );
  }}