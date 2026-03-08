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
    /**
     * Populated automatically when `email` matches an existing Negroni user.
     * Enables future client portal linking (Phase 3).
     */
    public linkedUserId: string | undefined,
    /** The user (founder or artist) who created this client record. */
    public createdByUserId: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
