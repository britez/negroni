import { Injectable } from '@nestjs/common';
import { User } from '@/domain/users/user.entity';
import { CreateUserUseCase } from '@/application/users/use-cases/create-user.use-case';
import { FindUserByIdUseCase } from '@/application/users/use-cases/find-user-by-id.use-case';
import { FindUserByEmailUseCase } from '@/application/users/use-cases/find-user-by-email.use-case';
import { ValidatePasswordUseCase } from '@/application/users/use-cases/validate-password.use-case';

/**
 * Thin facade kept for AuthModule backward compatibility.
 * Will be removed in the auth hexagonal refactor (Commit 10).
 */
@Injectable()
export class UsersService {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findUserByIdUseCase: FindUserByIdUseCase,
    private readonly findUserByEmailUseCase: FindUserByEmailUseCase,
    private readonly validatePasswordUseCase: ValidatePasswordUseCase,
  ) {}

  async findById(id: string): Promise<User> {
    return this.findUserByIdUseCase.execute(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findUserByEmailUseCase.execute(email);
  }

  async create(email: string, password: string, fullName: string): Promise<User> {
    return this.createUserUseCase.execute({ email, password, fullName });
  }

  async validatePassword(user: User, plainPassword: string): Promise<boolean> {
    return this.validatePasswordUseCase.execute(user, plainPassword);
  }
}
