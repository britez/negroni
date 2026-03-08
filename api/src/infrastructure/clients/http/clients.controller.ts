import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard, CurrentUser } from '@/common';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { CreateClientUseCase } from '@/application/clients/use-cases/create-client.use-case';
import { FindClientsByStudioUseCase } from '@/application/clients/use-cases/find-clients-by-studio.use-case';
import { FindClientByIdUseCase } from '@/application/clients/use-cases/find-client-by-id.use-case';
import { UpdateClientUseCase } from '@/application/clients/use-cases/update-client.use-case';
import { DeleteClientUseCase } from '@/application/clients/use-cases/delete-client.use-case';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@ApiTags('clients')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/clients')
export class ClientsController {
  constructor(
    private readonly createClientUseCase: CreateClientUseCase,
    private readonly findClientsByStudioUseCase: FindClientsByStudioUseCase,
    private readonly findClientByIdUseCase: FindClientByIdUseCase,
    private readonly updateClientUseCase: UpdateClientUseCase,
    private readonly deleteClientUseCase: DeleteClientUseCase,
  ) {}

  @ApiOperation({ summary: 'Create a new client in the studio' })
  @ApiResponse({ status: 201, description: 'Client created.' })
  @ApiResponse({ status: 409, description: 'Email already exists in this studio (CLIENT_EMAIL_CONFLICT).' })
  @Post()
  create(
    @Param('studioId') studioId: string,
    @Body() dto: CreateClientDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.createClientUseCase.execute({
      studioId,
      createdByUserId: user.sub,
      ...dto,
    });
  }

  @ApiOperation({ summary: 'List clients for the studio (filtered by role)' })
  @Get()
  findAll(
    @Param('studioId') studioId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.findClientsByStudioUseCase.execute({
      studioId,
      requesterId: user.sub,
      requesterRole: user.role,
    });
  }

  @ApiOperation({ summary: 'Get a client by ID' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.findClientByIdUseCase.execute(id);
  }

  @ApiOperation({ summary: 'Update a client' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateClientDto) {
    return this.updateClientUseCase.execute({ id, ...dto });
  }

  @ApiOperation({ summary: 'Delete a client' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.deleteClientUseCase.execute(id);
  }
}
