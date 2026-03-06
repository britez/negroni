import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { MikroOrmMiddleware } from '@mikro-orm/nestjs';
import { configuration } from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { StudiosModule } from './studios/studios.module';
import { ArtistsModule } from './artists/artists.module';
import { ClientsModule } from './clients/clients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { BillingModule } from './billing/billing.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { InventoryModule } from './inventory/inventory.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UploadsModule } from './uploads/uploads.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    DatabaseModule,
    // Domain modules
    AuthModule,
    UsersModule,
    StudiosModule,
    ArtistsModule,
    ClientsModule,
    AppointmentsModule,
    BillingModule,
    PortfolioModule,
    InventoryModule,
    NotificationsModule,
    UploadsModule,
    ReportsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // MikroORM RequestContext — must cover all routes for Unit of Work per request
    consumer.apply(MikroOrmMiddleware).forRoutes('*');
  }
}
