import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from '@/domain/users/user.entity';

@Injectable()
export class ValidatePasswordUseCase {
  async execute(user: User, plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, user.password);
  }
}
