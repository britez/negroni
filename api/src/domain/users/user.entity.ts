import { DomainEntity } from '@/common/domain';

/**
 * User domain entity — pure TypeScript, no ORM or framework decorators.
 * Password is always stored as bcrypt hash.
 */
export class User extends DomainEntity {
  constructor(
    id: string,
    public email: string,
    public password: string,
    public fullName: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
