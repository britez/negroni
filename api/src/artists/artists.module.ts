import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ArtistProfile } from './entities/artist-profile.entity';

@Module({
  imports: [MikroOrmModule.forFeature([ArtistProfile])],
  exports: [MikroOrmModule],
})
export class ArtistsModule {}
