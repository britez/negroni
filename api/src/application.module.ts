import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';

import { PersistenceModule } from './infrastructure/persistence.module';
import { AppConfig } from './config/configuration';
import { NOTIFICATION_QUEUE } from './application/notifications/notifications.constants';

// ── Use Cases — Users ───────────────────────────────────────────────────────
import { CreateUserUseCase } from './application/users/use-cases/create-user.use-case';
import { FindUserByIdUseCase } from './application/users/use-cases/find-user-by-id.use-case';
import { FindUserByEmailUseCase } from './application/users/use-cases/find-user-by-email.use-case';
import { ValidatePasswordUseCase } from './application/users/use-cases/validate-password.use-case';

// ── Use Cases — Studios ─────────────────────────────────────────────────────
import { CreateStudioUseCase } from './application/studios/use-cases/create-studio.use-case';
import { FindStudiosForUserUseCase } from './application/studios/use-cases/find-studios-for-user.use-case';
import { FindStudioByIdUseCase } from './application/studios/use-cases/find-studio-by-id.use-case';
import { UpsertStudioAvailabilityUseCase } from './application/studios/use-cases/upsert-studio-availability.use-case';
import { GetStudioAvailabilityUseCase } from './application/studios/use-cases/get-studio-availability.use-case';
import { GetAvailableBlocksUseCase } from './application/studios/use-cases/get-available-blocks.use-case';

// ── Use Cases — Appointments ────────────────────────────────────────────────
import { CreateAppointmentUseCase } from './application/appointments/use-cases/create-appointment.use-case';
import { FindAppointmentsByStudioUseCase } from './application/appointments/use-cases/find-appointments-by-studio.use-case';
import { FindAppointmentByIdUseCase } from './application/appointments/use-cases/find-appointment-by-id.use-case';
import { TransitionAppointmentStatusUseCase } from './application/appointments/use-cases/transition-appointment-status.use-case';

// ── Use Cases — Clients ─────────────────────────────────────────────────────
import { CreateClientUseCase } from './application/clients/use-cases/create-client.use-case';
import { FindClientsByStudioUseCase } from './application/clients/use-cases/find-clients-by-studio.use-case';
import { FindClientByIdUseCase } from './application/clients/use-cases/find-client-by-id.use-case';
import { UpdateClientUseCase } from './application/clients/use-cases/update-client.use-case';
import { DeleteClientUseCase } from './application/clients/use-cases/delete-client.use-case';

// ── Use Cases — Artists ─────────────────────────────────────────────────────
import { CreateArtistProfileUseCase } from './application/artists/use-cases/create-artist-profile.use-case';
import { FindArtistsByStudioUseCase } from './application/artists/use-cases/find-artists-by-studio.use-case';
import { UpdateArtistProfileUseCase } from './application/artists/use-cases/update-artist-profile.use-case';

// ── Use Cases — Billing ─────────────────────────────────────────────────────
import { CreatePaymentUseCase } from './application/billing/use-cases/create-payment.use-case';
import { FindPaymentsByAppointmentUseCase } from './application/billing/use-cases/find-payments-by-appointment.use-case';

// ── Use Cases — Portfolio ───────────────────────────────────────────────────
import { CreatePortfolioItemUseCase } from './application/portfolio/use-cases/create-portfolio-item.use-case';
import { FindPortfolioByStudioUseCase } from './application/portfolio/use-cases/find-portfolio-by-studio.use-case';
import { DeletePortfolioItemUseCase } from './application/portfolio/use-cases/delete-portfolio-item.use-case';

// ── Use Cases — Inventory ───────────────────────────────────────────────────
import { CreateInventoryItemUseCase } from './application/inventory/use-cases/create-inventory-item.use-case';
import { FindInventoryByStudioUseCase } from './application/inventory/use-cases/find-inventory-by-studio.use-case';
import { UpdateInventoryItemUseCase } from './application/inventory/use-cases/update-inventory-item.use-case';

// ── Use Cases — TattooWorks ─────────────────────────────────────────────────
import { CreateTattooWorkUseCase } from './application/tattoo-works/use-cases/create-tattoo-work.use-case';
import { FindTattooWorksByClientUseCase } from './application/tattoo-works/use-cases/find-tattoo-works-by-client.use-case';

// ── Application Services ────────────────────────────────────────────────────
import { RegisterFounderUseCase } from './application/auth/use-cases/register-founder.use-case';
import { LoginUseCase } from './application/auth/use-cases/login.use-case';
import { RefreshTokensUseCase } from './application/auth/use-cases/refresh-tokens.use-case';
import { UsersService } from './application/users/users.service';
import { StudiosService } from './application/studios/studios.service';

// ── Notifications ───────────────────────────────────────────────────────────
import { NotificationsService } from './application/notifications/notifications.service';
import { NotificationsProcessor } from './application/notifications/notifications.processor';

const USE_CASES = [
  // Users
  CreateUserUseCase,
  FindUserByIdUseCase,
  FindUserByEmailUseCase,
  ValidatePasswordUseCase,
  // Studios
  CreateStudioUseCase,
  FindStudiosForUserUseCase,
  FindStudioByIdUseCase,
  UpsertStudioAvailabilityUseCase,
  GetStudioAvailabilityUseCase,
  GetAvailableBlocksUseCase,
  // Appointments
  CreateAppointmentUseCase,
  FindAppointmentsByStudioUseCase,
  FindAppointmentByIdUseCase,
  TransitionAppointmentStatusUseCase,
  // Clients
  CreateClientUseCase,
  FindClientsByStudioUseCase,
  FindClientByIdUseCase,
  UpdateClientUseCase,
  DeleteClientUseCase,
  // Artists
  CreateArtistProfileUseCase,
  FindArtistsByStudioUseCase,
  UpdateArtistProfileUseCase,
  // Billing
  CreatePaymentUseCase,
  FindPaymentsByAppointmentUseCase,
  // Portfolio
  CreatePortfolioItemUseCase,
  FindPortfolioByStudioUseCase,
  DeletePortfolioItemUseCase,
  // Inventory
  CreateInventoryItemUseCase,
  FindInventoryByStudioUseCase,
  UpdateInventoryItemUseCase,
  // TattooWorks
  CreateTattooWorkUseCase,
  FindTattooWorksByClientUseCase,
  // Auth
  RegisterFounderUseCase,
  LoginUseCase,
  RefreshTokensUseCase,
];

/**
 * ApplicationModule — layer: application
 *
 * Owns all use cases across every bounded context, plus cross-cutting
 * application concerns (notifications).
 *
 * Dependency rule: imports PersistenceModule for repository port tokens.
 * Never imports InfrastructureModule.
 */
@Module({
  imports: [
    PersistenceModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (config: ConfigService<AppConfig>) => {
        const jwt = config.get('jwt', { infer: true });
        return {
          secret: jwt?.secret ?? '',
          signOptions: { expiresIn: jwt?.expiresIn ?? '15m' },
        };
      },
      inject: [ConfigService],
    }),
    BullModule.registerQueue({ name: NOTIFICATION_QUEUE }),
  ],
  providers: [
    ...USE_CASES,
    UsersService, // TODO: remove thin facade once all consumers use use cases directly
    StudiosService, // TODO: remove thin facade once all consumers use use cases directly
    NotificationsService,
    NotificationsProcessor,
  ],
  exports: [
    ...USE_CASES,
    UsersService,
    StudiosService,
    NotificationsService,
    JwtModule,
    PassportModule,
  ],
})
export class ApplicationModule {}
