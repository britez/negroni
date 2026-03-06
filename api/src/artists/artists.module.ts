import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ArtistProfileOrmEntity } from './infrastructure/persistence/entities/artist-profile-orm.entity';
import { MikroOrmArtistProfileRepository } from './infrastructure/persistence/mikroorm-artist-profile.repository';
import { ArtistsController } from './infrastructure/http/artists.controller';
import { ARTIST_PROFILE_REPOSITORY } from './domain/artist-profile.repository.port';
import { CreateArtistProfileUseCase } from './application/use-cases/create-artist-profile.use-case';
import { FindArtistsByStudioUseCase } from './application/use-cases/find-artists-by-studio.use-case';
import { UpdateArtistProfileUseCase } from './application/use-cases/update-artist-profile.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([ArtistProfileOrmEntity])],
  controllers: [ArtistsController],
  providers: [
    { provide: ARTIST_PROFILE_REPOSITORY, useClass: MikroOrmArtistProfileRepository },
    CreateArtistProfileUseCase,
    FindArtistsByStudioUseCase,
    UpdateArtistProfileUseCase,
  ],
})
export class ArtistsModule {}
