import { NotFoundException, ConflictException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`User ${id} not found`);
  }
}

export class UserAlreadyExistsException extends ConflictException {
  constructor(email: string) {
    super(`A user with email ${email} already exists`);
  }
}
