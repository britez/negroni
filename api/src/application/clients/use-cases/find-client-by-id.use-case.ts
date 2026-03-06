import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { ClientNotFoundException } from '@/domain/clients/client.exceptions';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindClientByIdUseCase implements UseCase<string, Client> {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute(id: string): Promise<Client> {
    const client = await this.clientRepository.findById(id);
    if (!client) throw new ClientNotFoundException(id);
    return client;
  }
}
