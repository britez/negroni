import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard, CurrentUser, JwtPayload } from '@/common';
import { GetStudioAvailabilityUseCase } from '@/application/studios/use-cases/get-studio-availability.use-case';
import { UpsertStudioAvailabilityUseCase } from '@/application/studios/use-cases/upsert-studio-availability.use-case';
import { GetAvailableBlocksUseCase } from '@/application/studios/use-cases/get-available-blocks.use-case';
import { UpsertAvailabilityDto } from './dto/upsert-availability.dto';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

@ApiTags('studios')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/availability')
export class StudioAvailabilityController {
  constructor(
    private readonly getStudioAvailabilityUseCase: GetStudioAvailabilityUseCase,
    private readonly upsertStudioAvailabilityUseCase: UpsertStudioAvailabilityUseCase,
    private readonly getAvailableBlocksUseCase: GetAvailableBlocksUseCase,
  ) {}

  @ApiOperation({ summary: 'Get studio availability configuration' })
  @Get()
  async getAvailability(@Param('studioId') studioId: string) {
    const availability = await this.getStudioAvailabilityUseCase.execute({ studioId });
    // Devolver directamente - no doble wrapper
    return availability ?? null;
  }

  @ApiOperation({ summary: 'Upsert studio availability configuration' })
  @Put()
  async upsertAvailability(
    @Param('studioId') studioId: string,
    @Body() dto: UpsertAvailabilityDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const availability = await this.upsertStudioAvailabilityUseCase.execute({
      studioId,
      requesterId: user.sub,
      schedule: dto.schedule,
      defaultBlockMin: dto.defaultBlockMin as 15 | 30 | 60 | 90 | 120,
    });
    // Devolver directamente - no doble wrapper
    return availability;
  }

  @ApiOperation({ summary: 'Get available time blocks for a date' })
  @Get('blocks')
  async getBlocks(
    @Param('studioId') studioId: string,
    @Query('date') date: string,
  ) {
    if (!date || !DATE_REGEX.test(date)) {
      throw new BadRequestException({
        code: 'STUDIO_AVAILABILITY_INVALID_DATE',
        message: "El parámetro 'date' es requerido y debe tener formato YYYY-MM-DD",
      });
    }

    const result = await this.getAvailableBlocksUseCase.execute({ studioId, date });
    // Sin wrapper - devolver directamente
    return result;
  }
}
