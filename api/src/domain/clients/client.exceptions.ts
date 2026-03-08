import { ConflictException, NotFoundException } from '@nestjs/common';

export class ClientNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Client with id "${id}" not found`);
  }
}

export class ClientEmailConflictException extends ConflictException {
  constructor(email: string) {
    super({
      error: 'CLIENT_EMAIL_CONFLICT',
      message: `Ya existe un cliente con el email "${email}" en este estudio.`,
      email,
    });
  }
}
