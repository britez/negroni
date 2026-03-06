import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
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
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { UseCase } from '@/common/domain';

export interface RegisterFounderInput {
  email: string;
  password: string;
  fullName: string;
  studioName: string;
  studioSlug: string;
}

export interface RegisterFounderOutput {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

@Injectable()
export class RegisterFounderUseCase
  implements UseCase<RegisterFounderInput, RegisterFounderOutput>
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

  async execute(input: RegisterFounderInput): Promise<RegisterFounderOutput> {
    // 1. Check email uniqueness
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) throw new UserAlreadyExistsException(input.email);

    // 2. Create user with hashed password
    const now = new Date();
    const hashed = await bcrypt.hash(input.password, 12);
    const user = await this.userRepository.save(
      new User(crypto.randomUUID(), input.email, hashed, input.fullName, now, now),
    );

    // 3. Create studio — auto-fallback on slug conflict (up to 5 attempts)
    let slug = input.studioSlug;
    let studio!: Studio;
    for (let attempt = 1; attempt <= 5; attempt++) {
      const slugTaken = await this.studioRepository.findBySlug(slug);
      if (!slugTaken) {
        studio = await this.studioRepository.save(
          new Studio(
            crypto.randomUUID(),
            input.studioName,
            slug,
            user.id,
            'free',
            undefined,
            undefined,
            now,
            now,
          ),
        );
        break;
      }
      if (attempt === 5) throw new StudioSlugAlreadyExistsException(slug);
      slug = `${input.studioSlug}-${attempt + 1}`;
    }

    // 4. Create founder membership
    await this.membershipRepository.save(
      new StudioMembership(
        crypto.randomUUID(),
        studio.id,
        user.id,
        StudioRole.FOUNDER,
        'active',
        undefined,
        undefined,
        now,
        now,
      ),
    );

    // 5. Issue tokens
    return this.issueTokens(user, studio.id);
  }

  private issueTokens(user: User, studioId: string): RegisterFounderOutput {
    const jwtConfig = this.config.get('jwt', { infer: true });

    const payload: JwtPayload = { sub: user.id, studioId, role: StudioRole.FOUNDER };

    const accessToken = this.jwtService.sign(payload, {
      secret: jwtConfig?.secret ?? '',
      expiresIn: jwtConfig?.expiresIn ?? '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: jwtConfig?.refreshSecret ?? '',
      expiresIn: jwtConfig?.refreshExpiresIn ?? '7d',
    });

    const { password: _password, ...safeUser } = user;

    return {
      accessToken,
      refreshToken,
      user: safeUser as Omit<User, 'password'>,
    };
  }
}
