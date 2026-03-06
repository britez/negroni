import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, CurrentUser, JwtPayload } from '@/common';
import { FindStudiosForUserUseCase } from '@/application/studios/use-cases/find-studios-for-user.use-case';
import { FindStudioByIdUseCase } from '@/application/studios/use-cases/find-studio-by-id.use-case';

@ApiTags('studios')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard)
@Controller('studios')
export class StudiosController {
  constructor(
    private readonly findStudiosForUserUseCase: FindStudiosForUserUseCase,
    private readonly findStudioByIdUseCase: FindStudioByIdUseCase,
  ) {}

  @ApiOperation({ summary: 'Get all active studios for the authenticated user' })
  @Get()
  findMyStudios(@CurrentUser() currentUser: JwtPayload) {
    return this.findStudiosForUserUseCase.execute(currentUser.sub);
  }

  @ApiOperation({ summary: 'Get a studio by ID' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.findStudioByIdUseCase.execute(id);
  }
}
