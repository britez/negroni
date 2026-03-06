import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { StudiosController } from './studios.controller';
import { StudiosService } from './studios.service';
import { Studio } from './entities/studio.entity';
import { StudioMembership } from './entities/studio-membership.entity';

@Module({
  imports: [MikroOrmModule.forFeature([Studio, StudioMembership])],
  controllers: [StudiosController],
  providers: [StudiosService],
  exports: [StudiosService],
})
export class StudiosModule {}
