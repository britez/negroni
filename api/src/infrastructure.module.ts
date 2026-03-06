import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { ApplicationModule } from './application.module';
import { JwtStrategy } from './auth/strategies/jwt.strategy';
import { StudioContextGuard } from './common/guards/studio-context.guard';

// ── Controllers ─────────────────────────────────────────────────────────────
import { AuthController } from './auth/auth.controller';
import { UsersController } from './users/infrastructure/http/users.controller';
import { StudiosController } from './studios/infrastructure/http/studios.controller';
import { ArtistsController } from './artists/infrastructure/http/artists.controller';
import { ClientsController } from './clients/infrastructure/http/clients.controller';
import { AppointmentsController } from './appointments/infrastructure/http/appointments.controller';
import { BillingController } from './billing/infrastructure/http/billing.controller';
import { PortfolioController } from './portfolio/infrastructure/http/portfolio.controller';
import { InventoryController } from './inventory/infrastructure/http/inventory.controller';
import { UploadsController } from './uploads/uploads.controller';

// ── Services (infrastructure-only) ──────────────────────────────────────────
import { UploadsService } from './uploads/uploads.service';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * InfrastructureModule — layer: infrastructure
 *
 * Owns all HTTP adapters (controllers), the Passport JWT strategy, and
 * infrastructure-only services (UploadsService). Imports ApplicationModule
 * to make every use case and AuthService available for controller injection.
 *
 * Dependency rule: imports ApplicationModule (never the other way around).
 * PersistenceModule is transitively available via ApplicationModule.
 */
@Module({
  imports: [
    ApplicationModule,
    MulterModule.register({
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (
        _req: Express.Request,
        file: Express.Multer.File,
        callback: (error: Error | null, acceptFile: boolean) => void,
      ) => {
        const allowedMimeTypes = [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/gif',
        ];
        if (allowedMimeTypes.includes(file.mimetype)) {
          callback(null, true);
        } else {
          callback(
            new Error(
              `Unsupported file type: ${file.mimetype}. Allowed: ${allowedMimeTypes.join(', ')}`,
            ),
            false,
          );
        }
      },
    }),
  ],
  controllers: [
    AuthController,
    UsersController,
    StudiosController,
    ArtistsController,
    ClientsController,
    AppointmentsController,
    BillingController,
    PortfolioController,
    InventoryController,
    UploadsController,
  ],
  providers: [
    JwtStrategy,
    StudioContextGuard,
    UploadsService,
  ],
})
export class InfrastructureModule {}
