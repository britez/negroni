import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { IUserRepository, USER_REPOSITORY } from '@/domain/users/user.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { ClientEmailConflictException } from '@/domain/clients/client.exceptions';
import { UseCase } from '@/common/domain';

export interface CreateClientInput {
  studioId: string;
  createdByUserId: string;
  fullName: string;
  email?: string;
  phone?: string;
  medicalNotes?: string;
  tags?: string[];
}

@Injectable()
export class CreateClientUseCase implements UseCase<CreateClientInput, Client> {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: CreateClientInput): Promise<Client> {
    // 1. Email uniqueness within the studio (per-studio constraint)
    if (input.email) {
      const existing = await this.clientRepository.findByEmailAndStudio(
        input.email,
        input.studioId,
      );
      if (existing) throw new ClientEmailConflictException(input.email);
    }

    // 2. Auto-link to a Negroni user account if email matches
    let linkedUserId: string | undefined;
    if (input.email) {
      const user = await this.userRepository.findByEmail(input.email);
      if (user) linkedUserId = user.id;
    }

    const now = new Date();
    const client = new Client(
      crypto.randomUUID(),
      input.studioId,
      input.fullName,
      input.email,
      input.phone,
      input.medicalNotes,
      input.tags ?? [],
      linkedUserId,
      input.createdByUserId,
      now,
      now,
    );
    return this.clientRepository.save(client);
  }
}
