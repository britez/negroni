import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { ClientNotFoundException } from '@/domain/clients/client.exceptions';
import { UseCase } from '@/common/domain';

export interface UpdateClientInput {
  id: string;
  fullName?: string;
  email?: string;
  phone?: string;
  medicalNotes?: string;
  tags?: string[];
}

@Injectable()
export class UpdateClientUseCase implements UseCase<UpdateClientInput, Client> {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute(input: UpdateClientInput): Promise<Client> {
    const client = await this.clientRepository.findById(input.id);
    if (!client) throw new ClientNotFoundException(input.id);

    if (input.fullName !== undefined) client.fullName = input.fullName;
    if (input.email !== undefined) client.email = input.email;
    if (input.phone !== undefined) client.phone = input.phone;
    if (input.medicalNotes !== undefined) client.medicalNotes = input.medicalNotes;
    if (input.tags !== undefined) client.tags = input.tags;
    client.updatedAt = new Date();

    return this.clientRepository.save(client);
  }
}
