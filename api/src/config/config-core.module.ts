import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { BullModule } from '@nestjs/bullmq';
import { configuration, AppConfig } from './configuration';

/**
 * ConfigCoreModule — layer: config
 *
 * Owns all third-party bootstrapping that is NOT business logic:
 *   - ConfigModule (global env/config factory)
 *   - MikroORM root connection (PostgreSQL)
 *   - BullMQ root connection (Redis)
 *   - ThrottlerModule
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    MikroOrmModule.forRootAsync({
      driver: PostgreSqlDriver,
      useFactory: (config: ConfigService<AppConfig>) => {
        const db = config.get('database', { infer: true });
        return {
          driver: PostgreSqlDriver,
          host: db?.host ?? 'localhost',
          port: db?.port ?? 5432,
          dbName: db?.name ?? 'negroni_dev',
          user: db?.user ?? 'negroni',
          password: db?.password ?? 'secret',
          entities: ['dist/**/*.entity.js'],
          entitiesTs: ['src/**/*.entity.ts'],
          migrations: {
            path: 'dist/database/migrations',
            pathTs: 'src/database/migrations',
            glob: '!(*.d).{js,ts}',
          },
          debug:
            (config.get('nodeEnv', { infer: true }) ?? 'development') ===
            'development',
        };
      },
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      useFactory: (config: ConfigService<AppConfig>) => {
        const redis = config.get('redis', { infer: true });
        return {
          connection: { url: redis?.url ?? 'redis://localhost:6379' },
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class ConfigCoreModule {}
