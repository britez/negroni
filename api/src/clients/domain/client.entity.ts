import { DomainEntity } from '@/common/domain';

export class Client extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public fullName: string,
    public email: string | undefined,
    public phone: string | undefined,
    public medicalNotes: string | undefined,
    public tags: string[],
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
