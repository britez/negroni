import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { StudiosService } from '../studios/studios.service';
import { AppConfig } from '../config/configuration';
import { StudioRole } from '../common/enums/studio-role.enum';
import { JwtPayload } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly studiosService: StudiosService,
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
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    const user = await this.usersService.create(email, password, fullName);
    const studio = await this.studiosService.create(studioName, studioSlug, user);

    return this.generateTokens(user, studio.id, StudioRole.FOUNDER);
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(user, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Load first active studio for this user
    const studios = await this.studiosService.findActiveStudiosForUser(user.id);
    if (studios.length === 0) {
      throw new UnauthorizedException('No active studio found for this user');
    }

    const studio = studios[0];
    const membership = await this.studiosService.findMembership(user.id, studio.id);
    const role = membership?.role ?? StudioRole.ARTIST;

    return this.generateTokens(user, studio.id, role);
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const jwtConfig = this.config.get('jwt', { infer: true });
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: jwtConfig?.refreshSecret ?? '',
      });

      const user = await this.usersService.findById(payload.sub);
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

    // Exclude password from the response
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
