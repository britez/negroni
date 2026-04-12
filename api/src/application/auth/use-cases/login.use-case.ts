import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { IUserRepository, USER_REPOSITORY } from '@/domain/users/user.repository.port';
import {
  IStudioMembershipRepository,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { AppConfig } from '@/config/configuration';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { UseCase } from '@/common/domain';
import { AuthTokens, issueAuthTokens } from '../issue-auth-tokens.helper';

export interface LoginInput {
  email: string;
  password: string;
}

@Injectable()
export class LoginUseCase implements UseCase<LoginInput, AuthTokens> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<AppConfig>,
  ) {}

  async execute(input: LoginInput): Promise<AuthTokens> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isValid = await bcrypt.compare(input.password, user.password);
    if (!isValid) throw new UnauthorizedException('Invalid credentials');

    const studios = await this.membershipRepository.findActiveStudiosForUser(user.id);
    if (studios.length === 0) {
      throw new UnauthorizedException({
        code: 'NO_ACTIVE_STUDIO',
        message: 'No active studio found for this user',
      });
    }

    const studio = studios[0];
    const membership = await this.membershipRepository.findByUserAndStudio(user.id, studio.id);
    const role = (membership?.role as StudioRole) ?? StudioRole.ARTIST;

    return issueAuthTokens(user, studio.id, role, this.jwtService, this.config);
  }
}
