import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { IUserRepository, USER_REPOSITORY } from '@/domain/users/user.repository.port';
import { User } from '@/domain/users/user.entity';
import { UserAlreadyExistsException } from '@/domain/users/user.exceptions';

export interface CreateUserInput {
  email: string;
  password: string;
  fullName: string;
}

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) throw new UserAlreadyExistsException(input.email);

    const hashed = await bcrypt.hash(input.password, 12);
    const now = new Date();
    const user = new User(
      crypto.randomUUID(),
      input.email,
      hashed,
      input.fullName,
      now,
      now,
    );
    return this.userRepository.save(user);
  }
}
