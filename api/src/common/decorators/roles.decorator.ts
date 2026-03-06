import { SetMetadata } from '@nestjs/common';
import { StudioRole } from '../enums/studio-role.enum';

export const ROLES_KEY = 'roles';

/**
 * Decorator to restrict an endpoint to specific studio roles.
 * @example @Roles(StudioRole.FOUNDER)
 */
export const Roles = (...roles: StudioRole[]) => SetMetadata(ROLES_KEY, roles);
