import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { RegisterFounderUseCase } from '@/application/auth/use-cases/register-founder.use-case';
import { LoginUseCase } from '@/application/auth/use-cases/login.use-case';
import { RefreshTokensUseCase } from '@/application/auth/use-cases/refresh-tokens.use-case';
import { JwtGuard } from '@/common/guards/jwt.guard';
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
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.registerFounderUseCase.execute({
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      studioName: dto.studioName,
      studioSlug: dto.studioSlug,
    });

    this.setRefreshCookie(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      user: tokens.user,
    };
  }

  @ApiOperation({ summary: 'Login and obtain JWT tokens' })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.loginUseCase.execute({
      email: dto.email,
      password: dto.password,
    });

    this.setRefreshCookie(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      user: tokens.user,
    };
  }

  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Body() dto: RefreshTokenDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.refreshTokensUseCase.execute({
      refreshToken: dto.refreshToken,
    });

    this.setRefreshCookie(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
    };
  }

  @ApiOperation({ summary: 'Logout — clear refresh token cookie' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie('refresh_token');
  }

  private setRefreshCookie(res: Response, refreshToken: string): void {
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
      path: '/api/v1/auth/refresh',
    });
  }
}
