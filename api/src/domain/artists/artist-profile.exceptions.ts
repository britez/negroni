import { NotFoundException } from '@nestjs/common';

export class ArtistProfileNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Artist profile with id "${id}" not found`);
  }
}
