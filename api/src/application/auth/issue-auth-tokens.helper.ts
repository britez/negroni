import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '@/config/configuration';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { User } from '@/domain/users/user.entity';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

export function issueAuthTokens(
  user: User,
  studioId: string,
  role: StudioRole,
  jwtService: JwtService,
  config: ConfigService<AppConfig>,
): AuthTokens {
  const jwtConfig = config.get('jwt', { infer: true });

  const payload: JwtPayload = { sub: user.id, studioId, role };

  const accessToken = jwtService.sign(payload, {
    secret: jwtConfig?.secret ?? '',
    expiresIn: jwtConfig?.expiresIn ?? '15m',
  });

  const refreshToken = jwtService.sign(payload, {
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
