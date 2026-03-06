import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { StudiosService } from './studios.service';
import { StudioOrmEntity } from './infrastructure/persistence/entities/studio-orm.entity';
import { StudioMembershipOrmEntity } from './infrastructure/persistence/entities/studio-membership-orm.entity';
import { MikroOrmStudioRepository, MikroOrmStudioMembershipRepository } from './infrastructure/persistence/mikroorm-studio.repository';
import { StudiosController } from './infrastructure/http/studios.controller';
import { STUDIO_REPOSITORY, STUDIO_MEMBERSHIP_REPOSITORY } from './domain/studio.repository.port';
import { CreateStudioUseCase } from './application/use-cases/create-studio.use-case';
import { FindStudiosForUserUseCase } from './application/use-cases/find-studios-for-user.use-case';
import { FindStudioByIdUseCase } from './application/use-cases/find-studio-by-id.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([StudioOrmEntity, StudioMembershipOrmEntity])],
  controllers: [StudiosController],
  providers: [
    { provide: STUDIO_REPOSITORY, useClass: MikroOrmStudioRepository },
    { provide: STUDIO_MEMBERSHIP_REPOSITORY, useClass: MikroOrmStudioMembershipRepository },
    CreateStudioUseCase,
    FindStudiosForUserUseCase,
    FindStudioByIdUseCase,
    StudiosService,
  ],
  exports: [StudiosService, CreateStudioUseCase, FindStudiosForUserUseCase, FindStudioByIdUseCase, STUDIO_MEMBERSHIP_REPOSITORY],
})
export class StudiosModule {}
