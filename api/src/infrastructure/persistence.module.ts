import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';

// ── ORM Entities ───────────────────────────────────────────────────────────
import { UserOrmEntity } from '../users/infrastructure/persistence/entities/user-orm.entity';
import { StudioOrmEntity } from '../studios/infrastructure/persistence/entities/studio-orm.entity';
import { StudioMembershipOrmEntity } from '../studios/infrastructure/persistence/entities/studio-membership-orm.entity';
import { AppointmentOrmEntity } from '../appointments/infrastructure/persistence/entities/appointment-orm.entity';
import { ClientOrmEntity } from '../clients/infrastructure/persistence/entities/client-orm.entity';
import { ArtistProfileOrmEntity } from '../artists/infrastructure/persistence/entities/artist-profile-orm.entity';
import { PaymentOrmEntity } from '../billing/infrastructure/persistence/entities/payment-orm.entity';
import { PortfolioItemOrmEntity } from '../portfolio/infrastructure/persistence/entities/portfolio-item-orm.entity';
import { InventoryItemOrmEntity } from '../inventory/infrastructure/persistence/entities/inventory-item-orm.entity';

// ── Repository Ports (tokens) ───────────────────────────────────────────────
import { USER_REPOSITORY } from '../users/domain/user.repository.port';
import {
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '../studios/domain/studio.repository.port';
import { APPOINTMENT_REPOSITORY } from '../appointments/domain/appointment.repository.port';
import { CLIENT_REPOSITORY } from '../clients/domain/client.repository.port';
import { ARTIST_PROFILE_REPOSITORY } from '../artists/domain/artist-profile.repository.port';
import { PAYMENT_REPOSITORY } from '../billing/domain/payment.repository.port';
import { PORTFOLIO_ITEM_REPOSITORY } from '../portfolio/domain/portfolio-item.repository.port';
import { INVENTORY_ITEM_REPOSITORY } from '../inventory/domain/inventory-item.repository.port';

// ── Repository Implementations ──────────────────────────────────────────────
import { MikroOrmUserRepository } from '../users/infrastructure/persistence/mikroorm-user.repository';
import {
  MikroOrmStudioRepository,
  MikroOrmStudioMembershipRepository,
} from '../studios/infrastructure/persistence/mikroorm-studio.repository';
import { MikroOrmAppointmentRepository } from '../appointments/infrastructure/persistence/mikroorm-appointment.repository';
import { MikroOrmClientRepository } from '../clients/infrastructure/persistence/mikroorm-client.repository';
import { MikroOrmArtistProfileRepository } from '../artists/infrastructure/persistence/mikroorm-artist-profile.repository';
import { MikroOrmPaymentRepository } from '../billing/infrastructure/persistence/mikroorm-payment.repository';
import { MikroOrmPortfolioItemRepository } from '../portfolio/infrastructure/persistence/mikroorm-portfolio-item.repository';
import { MikroOrmInventoryItemRepository } from '../inventory/infrastructure/persistence/mikroorm-inventory-item.repository';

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
  ],
})
export class PersistenceModule {}
