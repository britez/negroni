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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard } from '@/common';
import { CreateInventoryItemUseCase } from '@/application/inventory/use-cases/create-inventory-item.use-case';
import { FindInventoryByStudioUseCase } from '@/application/inventory/use-cases/find-inventory-by-studio.use-case';
import { UpdateInventoryItemUseCase } from '@/application/inventory/use-cases/update-inventory-item.use-case';
import { CreateInventoryItemDto } from './dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from './dto/update-inventory-item.dto';

@ApiTags('inventory')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/inventory')
export class InventoryController {
  constructor(
    private readonly createInventoryItemUseCase: CreateInventoryItemUseCase,
    private readonly findInventoryByStudioUseCase: FindInventoryByStudioUseCase,
    private readonly updateInventoryItemUseCase: UpdateInventoryItemUseCase,
  ) {}

  @ApiOperation({ summary: 'Add a new inventory item to the studio' })
  @Post()
  create(@Param('studioId') studioId: string, @Body() dto: CreateInventoryItemDto) {
    return this.createInventoryItemUseCase.execute({ studioId, ...dto });
  }

  @ApiOperation({ summary: 'List all inventory items for a studio' })
  @Get()
  findAll(@Param('studioId') studioId: string) {
    return this.findInventoryByStudioUseCase.execute(studioId);
  }

  @ApiOperation({ summary: 'Update an inventory item' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateInventoryItemDto) {
    return this.updateInventoryItemUseCase.execute({ id, ...dto });
  }
}
