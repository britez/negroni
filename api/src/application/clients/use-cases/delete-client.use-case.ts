import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { ClientNotFoundException } from '@/domain/clients/client.exceptions';
import { UseCase } from '@/common/domain';

@Injectable()
export class DeleteClientUseCase implements UseCase<string, void> {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const client = await this.clientRepository.findById(id);
    if (!client) throw new ClientNotFoundException(id);
    await this.clientRepository.delete(id);
  }
}
