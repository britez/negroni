import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ClientOrmEntity } from './infrastructure/persistence/entities/client-orm.entity';
import { MikroOrmClientRepository } from './infrastructure/persistence/mikroorm-client.repository';
import { ClientsController } from './infrastructure/http/clients.controller';
import { CLIENT_REPOSITORY } from './domain/client.repository.port';
import { CreateClientUseCase } from './application/use-cases/create-client.use-case';
import { FindClientsByStudioUseCase } from './application/use-cases/find-clients-by-studio.use-case';
import { FindClientByIdUseCase } from './application/use-cases/find-client-by-id.use-case';
import { UpdateClientUseCase } from './application/use-cases/update-client.use-case';
import { DeleteClientUseCase } from './application/use-cases/delete-client.use-case';

@Module({
  imports: [MikroOrmModule.forFeature([ClientOrmEntity])],
  controllers: [ClientsController],
  providers: [
    { provide: CLIENT_REPOSITORY, useClass: MikroOrmClientRepository },
    CreateClientUseCase,
    FindClientsByStudioUseCase,
    FindClientByIdUseCase,
    UpdateClientUseCase,
    DeleteClientUseCase,
  ],
  exports: [FindClientByIdUseCase],
})
export class ClientsModule {}
