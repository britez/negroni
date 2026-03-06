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
import { CreateArtistProfileUseCase } from '@/application/artists/use-cases/create-artist-profile.use-case';
import { FindArtistsByStudioUseCase } from '@/application/artists/use-cases/find-artists-by-studio.use-case';
import { UpdateArtistProfileUseCase } from '@/application/artists/use-cases/update-artist-profile.use-case';
import { CreateArtistProfileDto } from './dto/create-artist-profile.dto';
import { UpdateArtistProfileDto } from './dto/update-artist-profile.dto';

@ApiTags('artists')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/artists')
export class ArtistsController {
  constructor(
    private readonly createArtistProfileUseCase: CreateArtistProfileUseCase,
    private readonly findArtistsByStudioUseCase: FindArtistsByStudioUseCase,
    private readonly updateArtistProfileUseCase: UpdateArtistProfileUseCase,
  ) {}

  @ApiOperation({ summary: 'Create an artist profile in the studio' })
  @Post()
  create(@Param('studioId') studioId: string, @Body() dto: CreateArtistProfileDto) {
    return this.createArtistProfileUseCase.execute({ studioId, ...dto });
  }

  @ApiOperation({ summary: 'List all artists in the studio' })
  @Get()
  findAll(@Param('studioId') studioId: string) {
    return this.findArtistsByStudioUseCase.execute(studioId);
  }

  @ApiOperation({ summary: 'Update an artist profile' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateArtistProfileDto) {
    return this.updateArtistProfileUseCase.execute({ id, ...dto });
  }
}
