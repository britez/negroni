import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import {
  IStudioMembershipRepository,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { UseCase } from '@/common/domain';

export interface FindClientsByStudioInput {
  studioId: string;
  /** The ID of the user making the request, extracted from the JWT payload. */
  requesterId: string;
}

@Injectable()
export class FindClientsByStudioUseCase
  implements UseCase<FindClientsByStudioInput, Client[]>
{
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
  ) {}

  async execute(input: FindClientsByStudioInput): Promise<Client[]> {
    // Resolve the requester's role from the membership record.
    // StudioContextGuard already guarantees an active membership exists,
    // so this is a defensive check — should never throw in practice.
    const membership = await this.membershipRepository.findByUserAndStudio(
      input.requesterId,
      input.studioId,
    );
    if (!membership) throw new ForbiddenException();

    // Always scoped to the requested studio — never leaks cross-studio data.
    const clients = await this.clientRepository.findByStudio(input.studioId);

    if (membership.role === StudioRole.ARTIST) {
      // Artists only see the clients they created within this studio.
      return clients.filter((c) => c.createdByUserId === input.requesterId);
    }

    // FOUNDER sees all clients of THIS studio only (not all of Negroni).
    return clients;
  }
}
