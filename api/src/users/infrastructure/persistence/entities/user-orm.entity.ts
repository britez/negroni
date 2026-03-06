import { Entity, PrimaryKey, Property } from '@mikro-orm/core';

/**
 * ORM entity for User — contains MikroORM decorators.
 * Lives in infrastructure/persistence, NOT in domain/.
 */
@Entity({ tableName: 'user' })
export class UserOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @Property({ unique: true })
  email!: string;

  @Property()
  password!: string;

  @Property()
  fullName!: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
