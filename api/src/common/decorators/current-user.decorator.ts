import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { StudioRole } from '../enums/studio-role.enum';

export interface JwtPayload {
  sub: string;
  studioId: string;
  role: StudioRole;
  iat?: number;
  exp?: number;
}

/**
 * Parameter decorator that extracts the authenticated user's JWT payload from the request.
 * @example async getProfile(@CurrentUser() user: JwtPayload) { ... }
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest<Request & { user: JwtPayload }>();
    return request.user;
  },
);
