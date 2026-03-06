import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';

import { PersistenceModule } from './infrastructure/persistence.module';
import { AppConfig } from './config/configuration';
import { NOTIFICATION_QUEUE } from './notifications/notifications.constants';

// ── Use Cases — Users ───────────────────────────────────────────────────────
import { CreateUserUseCase } from './users/application/use-cases/create-user.use-case';
import { FindUserByIdUseCase } from './users/application/use-cases/find-user-by-id.use-case';
import { FindUserByEmailUseCase } from './users/application/use-cases/find-user-by-email.use-case';
import { ValidatePasswordUseCase } from './users/application/use-cases/validate-password.use-case';

// ── Use Cases — Studios ─────────────────────────────────────────────────────
import { CreateStudioUseCase } from './studios/application/use-cases/create-studio.use-case';
import { FindStudiosForUserUseCase } from './studios/application/use-cases/find-studios-for-user.use-case';
import { FindStudioByIdUseCase } from './studios/application/use-cases/find-studio-by-id.use-case';

// ── Use Cases — Appointments ────────────────────────────────────────────────
import { CreateAppointmentUseCase } from './appointments/application/use-cases/create-appointment.use-case';
import { FindAppointmentsByStudioUseCase } from './appointments/application/use-cases/find-appointments-by-studio.use-case';
import { FindAppointmentByIdUseCase } from './appointments/application/use-cases/find-appointment-by-id.use-case';
import { TransitionAppointmentStatusUseCase } from './appointments/application/use-cases/transition-appointment-status.use-case';

// ── Use Cases — Clients ─────────────────────────────────────────────────────
import { CreateClientUseCase } from './clients/application/use-cases/create-client.use-case';
import { FindClientsByStudioUseCase } from './clients/application/use-cases/find-clients-by-studio.use-case';
import { FindClientByIdUseCase } from './clients/application/use-cases/find-client-by-id.use-case';
import { UpdateClientUseCase } from './clients/application/use-cases/update-client.use-case';
import { DeleteClientUseCase } from './clients/application/use-cases/delete-client.use-case';

// ── Use Cases — Artists ─────────────────────────────────────────────────────
import { CreateArtistProfileUseCase } from './artists/application/use-cases/create-artist-profile.use-case';
import { FindArtistsByStudioUseCase } from './artists/application/use-cases/find-artists-by-studio.use-case';
import { UpdateArtistProfileUseCase } from './artists/application/use-cases/update-artist-profile.use-case';

// ── Use Cases — Billing ─────────────────────────────────────────────────────
import { CreatePaymentUseCase } from './billing/application/use-cases/create-payment.use-case';
import { FindPaymentsByAppointmentUseCase } from './billing/application/use-cases/find-payments-by-appointment.use-case';

// ── Use Cases — Portfolio ───────────────────────────────────────────────────
import { CreatePortfolioItemUseCase } from './portfolio/application/use-cases/create-portfolio-item.use-case';
import { FindPortfolioByStudioUseCase } from './portfolio/application/use-cases/find-portfolio-by-studio.use-case';
import { DeletePortfolioItemUseCase } from './portfolio/application/use-cases/delete-portfolio-item.use-case';

// ── Use Cases — Inventory ───────────────────────────────────────────────────
import { CreateInventoryItemUseCase } from './inventory/application/use-cases/create-inventory-item.use-case';
import { FindInventoryByStudioUseCase } from './inventory/application/use-cases/find-inventory-by-studio.use-case';
import { UpdateInventoryItemUseCase } from './inventory/application/use-cases/update-inventory-item.use-case';

// ── Application Services ────────────────────────────────────────────────────
import { AuthService } from './auth/auth.service';
import { UsersService } from './users/users.service';
import { StudiosService } from './studios/studios.service';

// ── Notifications ───────────────────────────────────────────────────────────
import { NotificationsService } from './notifications/notifications.service';
import { NotificationsProcessor } from './notifications/notifications.processor';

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
];

/**
 * ApplicationModule — layer: application
 *
 * Owns all use cases across every bounded context, plus application services
 * (AuthService) and cross-cutting application concerns (notifications).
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
    AuthService,
    UsersService, // TODO: remove thin facade once all consumers use use cases directly
    StudiosService, // TODO: remove thin facade once all consumers use use cases directly
    NotificationsService,
    NotificationsProcessor,
  ],
  exports: [
    ...USE_CASES,
    AuthService,
    UsersService,
    StudiosService,
    NotificationsService,
    JwtModule,
    PassportModule,
  ],
})
export class ApplicationModule {}
