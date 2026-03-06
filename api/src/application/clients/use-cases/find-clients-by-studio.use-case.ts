import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { UseCase } from '@/common/domain';

@Injectable()
export class FindClientsByStudioUseCase implements UseCase<string, Client[]> {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute(studioId: string): Promise<Client[]> {
    return this.clientRepository.findByStudio(studioId);
  }
}
