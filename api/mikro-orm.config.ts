import { defineConfig } from '@mikro-orm/postgresql';
import { configuration } from './src/config/configuration';

const config = configuration();

export default defineConfig({
  host: config.database.host,
  port: config.database.port,
  dbName: config.database.name,
  user: config.database.user,
  password: config.database.password,
  entities: ['dist/**/*-orm.entity.js', 'dist/src/infrastructure/**/*.entity.js'],
  entitiesTs: ['src/**/*-orm.entity.ts'],
  migrations: {
    path: 'dist/database/migrations',
    pathTs: 'src/database/migrations',
    glob: '!(*.d).{js,ts}',
  },
});
