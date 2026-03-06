import { NotFoundException } from '@nestjs/common';

export class PortfolioItemNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Portfolio item with id "${id}" not found`);
  }
}
