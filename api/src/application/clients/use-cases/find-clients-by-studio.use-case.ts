import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { UseCase } from '@/common/domain';

export interface FindClientsByStudioInput {
  studioId: string;
  /** The ID of the user making the request, extracted from the JWT payload. */
  requesterId: string;
  /** The role of the requester: founder sees all, artist sees only their own. */
  requesterRole: StudioRole;
}

@Injectable()
export class FindClientsByStudioUseCase
  implements UseCase<FindClientsByStudioInput, Client[]>
{
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute(input: FindClientsByStudioInput): Promise<Client[]> {
    // Always scoped to the requested studio — never leaks cross-studio data.
    const clients = await this.clientRepository.findByStudio(input.studioId);

    if (input.requesterRole === StudioRole.ARTIST) {
      // Artists only see the clients they created within this studio.
      return clients.filter((c) => c.createdByUserId === input.requesterId);
    }

    // FOUNDER sees all clients of THIS studio only (not all of Negroni).
    return clients;
  }
}
