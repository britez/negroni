import {
  Inject,
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { CreateUserUseCase } from '@/application/users/use-cases/create-user.use-case';
import { FindUserByEmailUseCase } from '@/application/users/use-cases/find-user-by-email.use-case';
import { FindUserByIdUseCase } from '@/application/users/use-cases/find-user-by-id.use-case';
import { ValidatePasswordUseCase } from '@/application/users/use-cases/validate-password.use-case';
import { CreateStudioUseCase } from '@/application/studios/use-cases/create-studio.use-case';
import { FindStudiosForUserUseCase } from '@/application/studios/use-cases/find-studios-for-user.use-case';
import {
  IStudioMembershipRepository,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { AppConfig } from '@/config/configuration';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { User } from '@/domain/users/user.entity';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findUserByEmailUseCase: FindUserByEmailUseCase,
    private readonly findUserByIdUseCase: FindUserByIdUseCase,
    private readonly validatePasswordUseCase: ValidatePasswordUseCase,
    private readonly createStudioUseCase: CreateStudioUseCase,
    private readonly findStudiosForUserUseCase: FindStudiosForUserUseCase,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<AppConfig>,
  ) {}

  async register(
    email: string,
    password: string,
    fullName: string,
    studioName: string,
    studioSlug: string,
  ): Promise<AuthTokens> {
    const existingUser = await this.findUserByEmailUseCase.execute(email);
    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    const user = await this.createUserUseCase.execute({ email, password, fullName });

    let slug = studioSlug;
    let studio!: Awaited<ReturnType<typeof this.createStudioUseCase.execute>>;
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        studio = await this.createStudioUseCase.execute({ name: studioName, slug, founder: user });
        break;
      } catch (e) {
        if (e instanceof StudioSlugAlreadyExistsException && attempt < 5) {
          slug = `${studioSlug}-${attempt + 1}`;
        } else {
          throw e;
        }
      }
    }

    return this.generateTokens(user, studio.id, StudioRole.FOUNDER);
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    const user = await this.findUserByEmailUseCase.execute(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.validatePasswordUseCase.execute(user, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const studios = await this.findStudiosForUserUseCase.execute(user.id);
    if (studios.length === 0) {
      throw new UnauthorizedException('No active studio found for this user');
    }

    const studio = studios[0];
    const membership = await this.membershipRepository.findByUserAndStudio(user.id, studio.id);
    const role = (membership?.role as StudioRole) ?? StudioRole.ARTIST;

    return this.generateTokens(user, studio.id, role);
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const jwtConfig = this.config.get('jwt', { infer: true });
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: jwtConfig?.refreshSecret ?? '',
      });

      const user = await this.findUserByIdUseCase.execute(payload.sub);
      return this.generateTokens(user, payload.studioId, payload.role);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private generateTokens(
    user: User,
    studioId: string,
    role: StudioRole,
  ): AuthTokens {
    const jwtConfig = this.config.get('jwt', { infer: true });

    const payload: JwtPayload = {
      sub: user.id,
      studioId,
      role,
    };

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

  async hashRefreshToken(token: string): Promise<string> {
    return bcrypt.hash(token, 10);
  }
}
