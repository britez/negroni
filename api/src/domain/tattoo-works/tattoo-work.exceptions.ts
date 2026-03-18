import { NotFoundException } from '@nestjs/common';

export class TattooWorkNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`TattooWork with id "${id}" not found`);
  }
}
