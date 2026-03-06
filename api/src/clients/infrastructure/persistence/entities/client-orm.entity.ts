import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { StudioOrmEntity } from '@/studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'client' })
export class ClientOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id' })
  studioId!: string;

  @Property()
  fullName!: string;

  @Property({ nullable: true, unique: true })
  email?: string;

  @Property({ nullable: true })
  phone?: string;

  @Property({ nullable: true, type: 'text' })
  medicalNotes?: string;

  @Property({ type: 'array', nullable: true })
  tags?: string[];

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
