import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StudiosService } from './studios.service';
import { JwtGuard, CurrentUser, JwtPayload } from '../common';

@ApiTags('studios')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard)
@Controller('studios')
export class StudiosController {
  constructor(private readonly studiosService: StudiosService) {}

  @ApiOperation({ summary: 'Get all active studios for the authenticated user' })
  @Get()
  async findMyStudios(@CurrentUser() currentUser: JwtPayload) {
    return this.studiosService.findActiveStudiosForUser(currentUser.sub);
  }

  @ApiOperation({ summary: 'Get a studio by ID' })
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.studiosService.findById(id);
  }
}
