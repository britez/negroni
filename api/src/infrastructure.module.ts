import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { ApplicationModule } from './application.module';
import { JwtStrategy } from './infrastructure/auth/strategies/jwt.strategy';
import { StudioContextGuard } from './common/guards/studio-context.guard';

// ── Controllers ─────────────────────────────────────────────────────────────
import { AuthController } from './infrastructure/auth/auth.controller';
import { UsersController } from './infrastructure/users/http/users.controller';
import { StudiosController } from './infrastructure/studios/http/studios.controller';
import { ArtistsController } from './infrastructure/artists/http/artists.controller';
import { ClientsController } from './infrastructure/clients/http/clients.controller';
import { AppointmentsController } from './infrastructure/appointments/http/appointments.controller';
import { BillingController } from './infrastructure/billing/http/billing.controller';
import { PortfolioController } from './infrastructure/portfolio/http/portfolio.controller';
import { InventoryController } from './infrastructure/inventory/http/inventory.controller';
import { UploadsController } from './infrastructure/uploads/uploads.controller';
import { TattooWorksController } from './infrastructure/tattoo-works/http/tattoo-works.controller';
import { StudioAvailabilityController } from './infrastructure/studios/http/studio-availability.controller';

// ── Services (infrastructure-only) ──────────────────────────────────────────
import { UploadsService } from './infrastructure/uploads/uploads.service';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * InfrastructureModule — layer: infrastructure
 *
 * Owns all HTTP adapters (controllers), the Passport JWT strategy, and
 * infrastructure-only services (UploadsService). Imports ApplicationModule
 * to make every use case available for controller injection.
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
    TattooWorksController,
    StudioAvailabilityController,
  ],
  providers: [
    JwtStrategy,
    StudioContextGuard,
    UploadsService,
  ],
})
export class InfrastructureModule {}
