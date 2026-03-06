import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { MikroOrmMiddleware } from '@mikro-orm/nestjs';
import { ConfigCoreModule } from './config/config-core.module';
import { DomainModule } from './domain.module';
import { ApplicationModule } from './application.module';
import { InfrastructureModule } from './infrastructure.module';

@Module({
  imports: [
    ConfigCoreModule,     // layer: config    — env, DB, BullMQ, Throttler
    DomainModule,         // layer: domain    — pure TS boundary (no providers)
    ApplicationModule,    // layer: application — use cases + auth + notifications
    InfrastructureModule, // layer: infrastructure — controllers + persistence + JWT
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // MikroORM RequestContext — must cover all routes for Unit of Work per request
    consumer.apply(MikroOrmMiddleware).forRoutes('*');
  }
}
