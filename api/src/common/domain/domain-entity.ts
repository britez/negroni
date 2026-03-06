/**
 * Abstract base class for all domain entities.
 * Provides common identity and audit fields.
 * Domain entities must NOT contain ORM decorators or framework imports.
 */
export abstract class DomainEntity {
  constructor(
    public readonly id: string,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
