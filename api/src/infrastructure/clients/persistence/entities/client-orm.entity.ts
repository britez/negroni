import { Entity, PrimaryKey, Property, ManyToOne, Unique } from '@mikro-orm/core';
import { StudioOrmEntity } from '@/infrastructure/studios/persistence/entities/studio-orm.entity';
import { UserOrmEntity } from '@/infrastructure/users/persistence/entities/user-orm.entity';

/**
 * Composite unique: only one client per (studio_id, email).
 * PostgreSQL allows multiple NULLs in a composite unique index, so anonymous
 * clients (no email) are unaffected.
 */
@Unique({ properties: ['studioId', 'email'] })
@Entity({ tableName: 'client' })
export class ClientOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id' })
  studioId!: string;

  @Property()
  fullName!: string;

  @Property({ nullable: true })
  email?: string;

  @Property({ nullable: true })
  phone?: string;

  @Property({ nullable: true, type: 'text' })
  medicalNotes?: string;

  @Property({ type: 'array', nullable: true })
  tags?: string[];

  /**
   * FK → user.id. Populated when the client's email matches a Negroni account.
   * Null for anonymous clients.
   */
  @ManyToOne(() => UserOrmEntity, {
    mapToPk: true,
    fieldName: 'linked_user_id',
    nullable: true,
  })
  linkedUserId?: string;

  /** FK → user.id. The studio member who created this client record. */
  @ManyToOne(() => UserOrmEntity, {
    mapToPk: true,
    fieldName: 'created_by_user_id',
  })
  createdByUserId!: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
