import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard } from '@/common';
import { CreateAppointmentUseCase } from '@/application/appointments/use-cases/create-appointment.use-case';
import { FindAppointmentsByStudioUseCase } from '@/application/appointments/use-cases/find-appointments-by-studio.use-case';
import { FindAppointmentByIdUseCase } from '@/application/appointments/use-cases/find-appointment-by-id.use-case';
import { TransitionAppointmentStatusUseCase } from '@/application/appointments/use-cases/transition-appointment-status.use-case';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { TransitionAppointmentDto } from './dto/transition-appointment.dto';

@ApiTags('appointments')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/appointments')
export class AppointmentsController {
  constructor(
    private readonly createAppointmentUseCase: CreateAppointmentUseCase,
    private readonly findAppointmentsByStudioUseCase: FindAppointmentsByStudioUseCase,
    private readonly findAppointmentByIdUseCase: FindAppointmentByIdUseCase,
    private readonly transitionAppointmentStatusUseCase: TransitionAppointmentStatusUseCase,
  ) {}

  @ApiOperation({ summary: 'Schedule a new appointment' })
  @Post()
  create(@Param('studioId') studioId: string, @Body() dto: CreateAppointmentDto) {
    return this.createAppointmentUseCase.execute({
      studioId,
      artistId: dto.artistId,
      clientId: dto.clientId,
      scheduledAt: new Date(dto.scheduledAt),
      durationMin: dto.durationMin,
      depositAmount: dto.depositAmount,
      totalAmount: dto.totalAmount,
      notes: dto.notes,
    });
  }

  @ApiOperation({ summary: 'List all appointments for a studio' })
  @Get()
  findAll(@Param('studioId') studioId: string) {
    return this.findAppointmentsByStudioUseCase.execute(studioId);
  }

  @ApiOperation({ summary: 'Get an appointment by ID' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.findAppointmentByIdUseCase.execute(id);
  }

  @ApiOperation({ summary: 'Transition appointment status' })
  @Patch(':id/status')
  transition(@Param('id') id: string, @Body() dto: TransitionAppointmentDto) {
    return this.transitionAppointmentStatusUseCase.execute({ id, status: dto.status });
  }
}
