import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { UseCase } from '@/common/domain';

export interface CreateClientInput {
  studioId: string;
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
  ) {}

  async execute(input: CreateClientInput): Promise<Client> {
    const now = new Date();
    const client = new Client(
      crypto.randomUUID(),
      input.studioId,
      input.fullName,
      input.email,
      input.phone,
      input.medicalNotes,
      input.tags ?? [],
      now,
      now,
    );
    return this.clientRepository.save(client);
  }
}
