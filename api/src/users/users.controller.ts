import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtGuard, CurrentUser, JwtPayload } from '../common';

@ApiTags('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @Get('me')
  async getProfile(@CurrentUser() currentUser: JwtPayload) {
    return this.usersService.findById(currentUser.sub);
  }
}
