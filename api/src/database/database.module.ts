import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../config/configuration';

@Module({
  imports: [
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
          // Entities are registered per-feature module via MikroOrmModule.forFeature()
          entities: ['dist/**/*.entity.js'],
          entitiesTs: ['src/**/*.entity.ts'],
          migrations: {
            path: 'dist/database/migrations',
            pathTs: 'src/database/migrations',
            glob: '!(*.d).{js,ts}',
          },
          // Debug SQL in development
          debug: (config.get('nodeEnv', { infer: true }) ?? 'development') === 'development',
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
