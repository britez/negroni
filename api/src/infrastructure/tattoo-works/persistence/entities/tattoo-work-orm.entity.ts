import { Entity, PrimaryKey, Property, Enum, ManyToOne } from '@mikro-orm/core';
import { TattooWorkStatus } from '@/domain/tattoo-works/tattoo-work.entity';
import { ClientOrmEntity } from '@/infrastructure/clients/persistence/entities/client-orm.entity';
import { StudioOrmEntity } from '@/infrastructure/studios/persistence/entities/studio-orm.entity';
import { UserOrmEntity } from '@/infrastructure/users/persistence/entities/user-orm.entity';
import { ArtistProfileOrmEntity } from '@/infrastructure/artists/persistence/entities/artist-profile-orm.entity';

@Entity({ tableName: 'tattoo_work' })
export class TattooWorkOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id' })
  studioId!: string;

  @ManyToOne(() => ClientOrmEntity, { mapToPk: true, fieldName: 'client_id' })
  clientId!: string;

  @ManyToOne(() => ArtistProfileOrmEntity, {
    mapToPk: true,
    fieldName: 'artist_id',
    nullable: true,
  })
  artistId?: string;

  @Property({ type: 'text' })
  description!: string;

  @Property({ nullable: true })
  bodyArea?: string;

  @Property({ nullable: true })
  style?: string;

  @Property({ nullable: true })
  estimatedSessions?: number;

  @Property({ type: 'decimal', nullable: true })
  estimatedBudget?: number;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Enum({
    items: () => ['draft', 'quoted', 'scheduled', 'in_progress', 'completed', 'cancelled'],
  })
  status: TattooWorkStatus = 'draft';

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
