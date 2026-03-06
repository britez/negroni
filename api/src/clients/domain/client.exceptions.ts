import { NotFoundException } from '@nestjs/common';

export class ClientNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Client with id "${id}" not found`);
  }
}
