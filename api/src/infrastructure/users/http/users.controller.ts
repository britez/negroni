import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, CurrentUser, JwtPayload } from '@/common';
import { FindUserByIdUseCase } from '@/application/users/use-cases/find-user-by-id.use-case';

@ApiTags('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly findUserByIdUseCase: FindUserByIdUseCase) {}

  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @Get('me')
  async getProfile(@CurrentUser() currentUser: JwtPayload) {
    const user = await this.findUserByIdUseCase.execute(currentUser.sub);
    const { password: _, ...profile } = user;
    return profile;
  }
}
