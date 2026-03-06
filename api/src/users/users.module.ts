import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { UserOrmEntity } from './infrastructure/persistence/entities/user-orm.entity';
import { MikroOrmUserRepository } from './infrastructure/persistence/mikroorm-user.repository';
import { USER_REPOSITORY } from './domain/user.repository.port';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { FindUserByIdUseCase } from './application/use-cases/find-user-by-id.use-case';
import { FindUserByEmailUseCase } from './application/use-cases/find-user-by-email.use-case';
import { ValidatePasswordUseCase } from './application/use-cases/validate-password.use-case';
import { UsersService } from './users.service';
import { UsersController } from './infrastructure/http/users.controller';

@Module({
  imports: [MikroOrmModule.forFeature([UserOrmEntity])],
  providers: [
    { provide: USER_REPOSITORY, useClass: MikroOrmUserRepository },
    CreateUserUseCase,
    FindUserByIdUseCase,
    FindUserByEmailUseCase,
    ValidatePasswordUseCase,
    UsersService,
  ],
  controllers: [UsersController],
  exports: [
    UsersService,
    FindUserByIdUseCase,
    FindUserByEmailUseCase,
    CreateUserUseCase,
    ValidatePasswordUseCase,
  ],
})
export class UsersModule {}

