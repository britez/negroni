import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard, CurrentUser } from '@/common';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { CreateTattooWorkUseCase } from '@/application/tattoo-works/use-cases/create-tattoo-work.use-case';
import { FindTattooWorksByClientUseCase } from '@/application/tattoo-works/use-cases/find-tattoo-works-by-client.use-case';
import { CreateTattooWorkDto } from './dto/create-tattoo-work.dto';

@ApiTags('tattoo-works')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/clients/:clientId/works')
export class TattooWorksController {
  constructor(
    private readonly createTattooWorkUseCase: CreateTattooWorkUseCase,
    private readonly findTattooWorksByClientUseCase: FindTattooWorksByClientUseCase,
  ) {}

  @ApiOperation({ summary: 'Register a potential deal (tattoo work) for a client' })
  @ApiResponse({ status: 201, description: 'TattooWork created.' })
  @ApiResponse({ status: 404, description: 'Client not found in this studio.' })
  @ApiResponse({ status: 404, description: 'Artist profile not found in this studio.' })
  @Post()
  create(
    @Param('studioId') studioId: string,
    @Param('clientId') clientId: string,
    @Body() dto: CreateTattooWorkDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.createTattooWorkUseCase.execute({
      studioId,
      clientId,
      createdByUserId: user.sub,
      ...dto,
    });
  }

  @ApiOperation({ summary: 'List tattoo works for a client' })
  @ApiResponse({ status: 200, description: 'List of tattoo works.' })
  @Get()
  findAll(
    @Param('studioId') studioId: string,
    @Param('clientId') clientId: string,
  ) {
    return this.findTattooWorksByClientUseCase.execute({ clientId, studioId });
  }
}
