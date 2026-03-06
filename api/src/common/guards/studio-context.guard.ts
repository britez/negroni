import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { Request } from 'express';
import { JwtPayload } from '../decorators/current-user.decorator';

/**
 * Guard that validates the user has an active StudioMembership for the
 * studioId present in their JWT payload.
 *
 * This is the multi-tenant isolation boundary: no user can access resources
 * from a studio they are not an active member of.
 *
 * Must be used together with JwtGuard (which populates req.user).
 *
 * NOTE: This guard performs a DB query. It is intentionally separate from
 * JwtGuard so it can be applied selectively on routes that require tenant context.
 */
@Injectable()
export class StudioContextGuard implements CanActivate {
  constructor(private readonly em: EntityManager) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user: JwtPayload }>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('No authentication token provided');
    }

    if (!user.studioId) {
      throw new ForbiddenException('No studio context in token');
    }

    // Lazy import to avoid circular dependency — StudioMembership entity
    // will be registered once the studios module is created.
    // This guard will be fully functional from commit 09 onwards.
    const result = await this.em.getConnection().execute<{ count: string }[]>(
      `SELECT COUNT(*)::int as count
       FROM studio_membership
       WHERE user_id = ? AND studio_id = ? AND status = 'active'`,
      [user.sub, user.studioId],
    );

    const count = result[0]?.count ?? '0';

    if (parseInt(String(count), 10) === 0) {
      throw new ForbiddenException(
        'You are not an active member of this studio',
      );
    }

    return true;
  }
}
