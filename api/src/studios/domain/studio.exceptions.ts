import { NotFoundException, ConflictException } from '@nestjs/common';

export class StudioNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Studio ${id} not found`);
  }
}

export class StudioSlugAlreadyExistsException extends ConflictException {
  constructor(slug: string) {
    super(`A studio with slug "${slug}" already exists`);
  }
}
