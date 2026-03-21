import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';

// ── ORM Entities ───────────────────────────────────────────────────────────
import { UserOrmEntity } from './users/persistence/entities/user-orm.entity';
import { StudioOrmEntity } from './studios/persistence/entities/studio-orm.entity';
import { StudioMembershipOrmEntity } from './studios/persistence/entities/studio-membership-orm.entity';
import { AppointmentOrmEntity } from './appointments/persistence/entities/appointment-orm.entity';
import { ClientOrmEntity } from './clients/persistence/entities/client-orm.entity';
import { ArtistProfileOrmEntity } from './artists/persistence/entities/artist-profile-orm.entity';
import { PaymentOrmEntity } from './billing/persistence/entities/payment-orm.entity';
import { PortfolioItemOrmEntity } from './portfolio/persistence/entities/portfolio-item-orm.entity';
import { InventoryItemOrmEntity } from './inventory/persistence/entities/inventory-item-orm.entity';
import { TattooWorkOrmEntity } from './tattoo-works/persistence/entities/tattoo-work-orm.entity';
import { StudioAvailabilityOrmEntity } from './studios/persistence/entities/studio-availability-orm.entity';

// ── Repository Ports (tokens) ───────────────────────────────────────────────
import { USER_REPOSITORY } from '../domain/users/user.repository.port';
import {
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '../domain/studios/studio.repository.port';
import { APPOINTMENT_REPOSITORY } from '../domain/appointments/appointment.repository.port';
import { CLIENT_REPOSITORY } from '../domain/clients/client.repository.port';
import { ARTIST_PROFILE_REPOSITORY } from '../domain/artists/artist-profile.repository.port';
import { PAYMENT_REPOSITORY } from '../domain/billing/payment.repository.port';
import { PORTFOLIO_ITEM_REPOSITORY } from '../domain/portfolio/portfolio-item.repository.port';
import { INVENTORY_ITEM_REPOSITORY } from '../domain/inventory/inventory-item.repository.port';
import { TATTOO_WORK_REPOSITORY } from '../domain/tattoo-works/tattoo-work.repository.port';
import { STUDIO_AVAILABILITY_REPOSITORY } from '../domain/studios/studio-availability.repository.port';

// ── Repository Implementations ──────────────────────────────────────────────
import { MikroOrmUserRepository } from './users/persistence/mikroorm-user.repository';
import {
  MikroOrmStudioRepository,
  MikroOrmStudioMembershipRepository,
} from './studios/persistence/mikroorm-studio.repository';
import { MikroOrmAppointmentRepository } from './appointments/persistence/mikroorm-appointment.repository';
import { MikroOrmClientRepository } from './clients/persistence/mikroorm-client.repository';
import { MikroOrmArtistProfileRepository } from './artists/persistence/mikroorm-artist-profile.repository';
import { MikroOrmPaymentRepository } from './billing/persistence/mikroorm-payment.repository';
import { MikroOrmPortfolioItemRepository } from './portfolio/persistence/mikroorm-portfolio-item.repository';
import { MikroOrmInventoryItemRepository } from './inventory/persistence/mikroorm-inventory-item.repository';
import { MikroOrmTattooWorkRepository } from './tattoo-works/persistence/mikroorm-tattoo-work.repository';
import { MikroOrmStudioAvailabilityRepository } from './studios/persistence/mikroorm-studio-availability.repository';

/**
 * PersistenceModule — sublayer of infrastructure
 *
 * Registers every ORM entity and binds every repository port token to its
 * MikroORM implementation. Exported tokens are consumed by ApplicationModule.
 */
@Module({
  imports: [
    MikroOrmModule.forFeature([
      UserOrmEntity,
      StudioOrmEntity,
      StudioMembershipOrmEntity,
      AppointmentOrmEntity,
      ClientOrmEntity,
      ArtistProfileOrmEntity,
      PaymentOrmEntity,
      PortfolioItemOrmEntity,
      InventoryItemOrmEntity,
      TattooWorkOrmEntity,
      StudioAvailabilityOrmEntity,
    ]),
  ],
  providers: [
    { provide: USER_REPOSITORY, useClass: MikroOrmUserRepository },
    { provide: STUDIO_REPOSITORY, useClass: MikroOrmStudioRepository },
    {
      provide: STUDIO_MEMBERSHIP_REPOSITORY,
      useClass: MikroOrmStudioMembershipRepository,
    },
    { provide: APPOINTMENT_REPOSITORY, useClass: MikroOrmAppointmentRepository },
    { provide: CLIENT_REPOSITORY, useClass: MikroOrmClientRepository },
    {
      provide: ARTIST_PROFILE_REPOSITORY,
      useClass: MikroOrmArtistProfileRepository,
    },
    { provide: PAYMENT_REPOSITORY, useClass: MikroOrmPaymentRepository },
    {
      provide: PORTFOLIO_ITEM_REPOSITORY,
      useClass: MikroOrmPortfolioItemRepository,
    },
    {
      provide: INVENTORY_ITEM_REPOSITORY,
      useClass: MikroOrmInventoryItemRepository,
    },
    {
      provide: TATTOO_WORK_REPOSITORY,
      useClass: MikroOrmTattooWorkRepository,
    },
    {
      provide: STUDIO_AVAILABILITY_REPOSITORY,
      useClass: MikroOrmStudioAvailabilityRepository,
    },
  ],
  exports: [
    USER_REPOSITORY,
    STUDIO_REPOSITORY,
    STUDIO_MEMBERSHIP_REPOSITORY,
    APPOINTMENT_REPOSITORY,
    CLIENT_REPOSITORY,
    ARTIST_PROFILE_REPOSITORY,
    PAYMENT_REPOSITORY,
    PORTFOLIO_ITEM_REPOSITORY,
    INVENTORY_ITEM_REPOSITORY,
    TATTOO_WORK_REPOSITORY,
    STUDIO_AVAILABILITY_REPOSITORY,
  ],
})
export class PersistenceModule {}
