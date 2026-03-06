import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard, StudioContextGuard } from '@/common';
import { CreatePortfolioItemUseCase } from '@/application/portfolio/use-cases/create-portfolio-item.use-case';
import { FindPortfolioByStudioUseCase } from '@/application/portfolio/use-cases/find-portfolio-by-studio.use-case';
import { DeletePortfolioItemUseCase } from '@/application/portfolio/use-cases/delete-portfolio-item.use-case';
import { CreatePortfolioItemDto } from './dto/create-portfolio-item.dto';

@ApiTags('portfolio')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/portfolio')
export class PortfolioController {
  constructor(
    private readonly createPortfolioItemUseCase: CreatePortfolioItemUseCase,
    private readonly findPortfolioByStudioUseCase: FindPortfolioByStudioUseCase,
    private readonly deletePortfolioItemUseCase: DeletePortfolioItemUseCase,
  ) {}

  @ApiOperation({ summary: 'Upload a new portfolio item' })
  @Post()
  create(@Param('studioId') studioId: string, @Body() dto: CreatePortfolioItemDto) {
    return this.createPortfolioItemUseCase.execute({ studioId, ...dto });
  }

  @ApiOperation({ summary: 'List all portfolio items for a studio' })
  @Get()
  findAll(@Param('studioId') studioId: string) {
    return this.findPortfolioByStudioUseCase.execute(studioId);
  }

  @ApiOperation({ summary: 'Delete a portfolio item' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.deletePortfolioItemUseCase.execute(id);
  }
}
