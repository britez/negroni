import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';
import { StudiosModule } from '../studios/studios.module';
import { AppConfig } from '../config/configuration';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (config: ConfigService<AppConfig>) => {
        const jwt = config.get('jwt', { infer: true });
        return {
          secret: jwt?.secret ?? '',
          signOptions: { expiresIn: jwt?.expiresIn ?? '15m' },
        };
      },
      inject: [ConfigService],
    }),
    UsersModule,
    StudiosModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule {}
