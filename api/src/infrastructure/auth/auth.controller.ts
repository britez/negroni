import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RegisterFounderUseCase } from '@/application/auth/use-cases/register-founder.use-case';
import { LoginUseCase } from '@/application/auth/use-cases/login.use-case';
import { RefreshTokensUseCase } from '@/application/auth/use-cases/refresh-tokens.use-case';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerFounderUseCase: RegisterFounderUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokensUseCase: RefreshTokensUseCase,
  ) {}

  @ApiOperation({ summary: 'Register a new founder and their studio' })
  @ApiResponse({ status: 201, description: 'Founder registered. Returns accessToken + user (no password).' })
  @ApiResponse({ status: 400, description: 'Validation error — check password strength, email format or slug format.' })
  @ApiResponse({ status: 409, description: 'Email already registered or slug could not be auto-resolved after 5 attempts.' })
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const tokens = await this.registerFounderUseCase.execute({
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      studioName: dto.studioName,
      studioSlug: dto.studioSlug,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: tokens.user,
    };
  }

  @ApiOperation({ summary: 'Login and obtain JWT tokens' })
  @ApiResponse({ status: 200, description: 'Login successful. Returns accessToken + refreshToken + user (no password).' })
  @ApiResponse({ status: 401, description: 'Invalid credentials or no active studio (code: NO_ACTIVE_STUDIO).' })
  @ApiResponse({ status: 429, description: 'Too many login attempts. Try again later.' })
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const tokens = await this.loginUseCase.execute({
      email: dto.email,
      password: dto.password,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: tokens.user,
    };
  }

  @ApiOperation({ summary: 'Refresh both tokens using a valid refresh token' })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    const tokens = await this.refreshTokensUseCase.execute({
      refreshToken: dto.refreshToken,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }
}
