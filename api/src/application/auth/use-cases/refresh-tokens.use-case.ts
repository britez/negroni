import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IUserRepository, USER_REPOSITORY } from '@/domain/users/user.repository.port';
import { AppConfig } from '@/config/configuration';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { UseCase } from '@/common/domain';
import { AuthTokens, issueAuthTokens } from '../issue-auth-tokens.helper';

export interface RefreshTokensInput {
  refreshToken: string;
}

@Injectable()
export class RefreshTokensUseCase implements UseCase<RefreshTokensInput, AuthTokens> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<AppConfig>,
  ) {}

  async execute(input: RefreshTokensInput): Promise<AuthTokens> {
    try {
      const jwtConfig = this.config.get('jwt', { infer: true });
      const payload = this.jwtService.verify<JwtPayload>(input.refreshToken, {
        secret: jwtConfig?.refreshSecret ?? '',
      });

      const user = await this.userRepository.findById(payload.sub);
      if (!user) throw new UnauthorizedException('Invalid or expired refresh token');

      return issueAuthTokens(user, payload.studioId, payload.role as StudioRole, this.jwtService, this.config);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
