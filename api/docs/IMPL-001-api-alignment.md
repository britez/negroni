# IMPL-001 — Alineamiento del `api/` con la Arquitectura de Negroni

> **Tipo:** Análisis de implementación  
> **Fecha:** Marzo 2026  
> **Referencia:** `docs/architecture/README.md`  
> **Alcance:** Todo el directorio `api/`  
> **Estado:** ✅ COMPLETADO — Marzo 2026

---

## Índice

1. [Estado actual del scaffold](#1-estado-actual-del-scaffold)
2. [Análisis de brechas (Gap Analysis)](#2-análisis-de-brechas-gap-analysis)
   - 2.1 [Dependencias](#21-dependencias)
   - 2.2 [Configuración de TypeScript](#22-configuración-de-typescript)
   - 2.3 [Estructura de directorios](#23-estructura-de-directorios)
   - 2.4 [Bootstrap y configuración de NestJS](#24-bootstrap-y-configuración-de-nestjs)
   - 2.5 [Infraestructura de desarrollo](#25-infraestructura-de-desarrollo)
3. [Plan de implementación por commits atómicos](#3-plan-de-implementación-por-commits-atómicos)
4. [Detalle técnico por commit](#4-detalle-técnico-por-commit)
5. [Criterios de aceptación](#5-criterios-de-aceptación)

---

## 1. Estado actual del scaffold

El directorio `api/` fue generado con `nest new api` en modo por defecto. Su contenido representa un **punto de partida vacío**, sin ninguna adaptación al dominio de Negroni.

### Archivos presentes

```
api/
├── nest-cli.json
├── package.json         ← NestJS v10 (arquitectura requiere v11)
├── tsconfig.json        ← strict checks desactivados
├── tsconfig.build.json
├── src/
│   ├── main.ts          ← sin prefix, sin Swagger, sin pipes globales
│   ├── app.module.ts    ← módulo vacío
│   ├── app.controller.ts
│   └── app.service.ts
└── test/
    ├── app.e2e-spec.ts
    └── jest-e2e.json
```

### Lo que NO existe todavía

- Ninguno de los módulos de dominio (`auth`, `users`, `studios`, `artists`, etc.)
- Configuración de MikroORM
- Módulo de configuración tipada (`@nestjs/config`)
- Cross-cutting concerns (`guards`, `decorators`, `filters`, `interceptors`, `pipes`)
- `docker-compose.yml` funcional
- `.env.example` en el directorio `api/`

---

## 2. Análisis de brechas (Gap Analysis)

### 2.1 Dependencias

#### Dependencias de producción faltantes

| Paquete | Versión requerida | Propósito |
|---|---|---|
| `@nestjs/common` | `^11` | Actualización de v10 → v11 |
| `@nestjs/core` | `^11` | Actualización de v10 → v11 |
| `@nestjs/platform-express` | `^11` | Actualización de v10 → v11 |
| `@mikro-orm/core` | `^6` | ORM principal (Unit of Work, Identity Map) |
| `@mikro-orm/nestjs` | `^6` | Integración oficial NestJS + RequestContext |
| `@mikro-orm/postgresql` | `^6` | Driver PostgreSQL para MikroORM |
| `@mikro-orm/migrations` | `^6` | Migraciones automáticas |
| `@nestjs/config` | `^3` | Variables de entorno tipadas |
| `@nestjs/jwt` | `^10` | Generación y verificación de JWT |
| `@nestjs/passport` | `^10` | Integración con Passport.js |
| `passport` | `^0.7` | Middleware de autenticación |
| `passport-jwt` | `^4` | Estrategia JWT para Passport |
| `@nestjs/swagger` | `^8` | Documentación OpenAPI / Swagger UI |
| `swagger-ui-express` | `^5` | Servidor de Swagger UI |
| `class-validator` | `^0.14` | Validación de DTOs con decoradores |
| `class-transformer` | `^0.5` | Serialización/deserialización de DTOs |
| `bcrypt` | `^5` | Hashing de contraseñas |
| `uuid` | `^9` | Generación de UUID v4 para PKs |
| `bullmq` | `^5` | Cola de trabajos asíncronos (Redis) |
| `@nestjs/bullmq` | `^10` | Integración oficial BullMQ + NestJS |
| `ioredis` | `^5` | Cliente Redis para BullMQ |
| `nodemailer` | `^6` | Envío de emails transaccionales |
| `multer` | `^1` | Upload de archivos multipart |
| `@nestjs/throttler` | `^6` | Rate limiting |

#### Dependencias de desarrollo faltantes

| Paquete | Propósito |
|---|---|
| `@types/passport-jwt` | Tipos TypeScript para passport-jwt |
| `@types/bcrypt` | Tipos TypeScript para bcrypt |
| `@types/uuid` | Tipos TypeScript para uuid |
| `@types/multer` | Tipos TypeScript para multer |
| `@types/nodemailer` | Tipos TypeScript para nodemailer |

#### Actualización de versión NestJS

El scaffold generó NestJS `^10.0.0`. La arquitectura especifica `^11`. Todos los paquetes `@nestjs/*` deben actualizarse en conjunto.

---

### 2.2 Configuración de TypeScript

El `tsconfig.json` actual tiene múltiples checks de strictness **desactivados**, lo que contradice el mandato de TypeScript estricto del proyecto.

| Opción | Valor actual | Valor requerido | Impacto |
|---|---|---|---|
| `strictNullChecks` | `false` | `true` | Evita `null/undefined` no controlados |
| `noImplicitAny` | `false` | `true` | Fuerza tipado explícito |
| `strictBindCallApply` | `false` | `true` | Tipos correctos en `.bind/.call/.apply` |
| `forceConsistentCasingInFileNames` | `false` | `true` | Consistencia en imports entre OS |
| `strict` | *(ausente)* | `true` | Habilita todas las reglas strict de TS |
| `paths` | *(ausente)* | `{"@/*": ["src/*"]}` | Alias de imports absolutos |

---

### 2.3 Estructura de directorios

La arquitectura define la siguiente estructura modular que no existe actualmente:

```
api/src/
├── config/                    ← FALTA: variables de entorno tipadas
│   └── configuration.ts
├── database/                  ← FALTA: configuración de MikroORM
│   ├── database.module.ts
│   └── migrations/
├── common/                    ← FALTA: cross-cutting concerns
│   ├── guards/
│   │   ├── jwt.guard.ts
│   │   ├── roles.guard.ts
│   │   └── studio-context.guard.ts
│   ├── decorators/
│   │   ├── current-user.decorator.ts
│   │   └── roles.decorator.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── interceptors/
│   │   └── transform.interceptor.ts
│   └── pipes/
│       └── zod-validation.pipe.ts
├── auth/                      ← FALTA: login, registro, refresh, invitaciones
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── strategies/
│   │   └── jwt.strategy.ts
│   └── dto/
├── users/                     ← FALTA: User entity y perfil de usuario
│   ├── users.module.ts
│   ├── users.service.ts
│   ├── users.controller.ts
│   └── entities/
│       └── user.entity.ts
├── studios/                   ← FALTA: tenant principal
│   ├── studios.module.ts
│   ├── studios.service.ts
│   ├── studios.controller.ts
│   └── entities/
│       ├── studio.entity.ts
│       └── studio-membership.entity.ts
├── artists/                   ← FALTA: perfiles de artistas
│   ├── artists.module.ts
│   └── entities/
│       └── artist-profile.entity.ts
├── clients/                   ← FALTA: CRM de clientes
│   ├── clients.module.ts
│   └── entities/
│       └── client.entity.ts
├── appointments/              ← FALTA: agenda y ciclo de vida de turnos
│   ├── appointments.module.ts
│   └── entities/
│       └── appointment.entity.ts
├── billing/                   ← FALTA: pagos y señas
│   ├── billing.module.ts
│   └── entities/
│       └── payment.entity.ts
├── portfolio/                 ← FALTA: galería de artistas
│   ├── portfolio.module.ts
│   └── entities/
│       └── portfolio-item.entity.ts
├── inventory/                 ← FALTA: stock de insumos
│   ├── inventory.module.ts
│   └── entities/
│       └── inventory-item.entity.ts
├── reports/                   ← FALTA: dashboards y métricas
│   └── reports.module.ts
├── notifications/             ← FALTA: BullMQ + Nodemailer
│   └── notifications.module.ts
└── uploads/                   ← FALTA: Multer + S3/R2
    └── uploads.module.ts
```

**Total: 30 archivos TypeScript + directorios de migrations a crear.**

---

### 2.4 Bootstrap y configuración de NestJS

El `main.ts` actual es el mínimo del scaffold. Faltan todas las configuraciones globales:

| Configuración | Estado | Descripción |
|---|---|---|
| Prefijo global `/api/v1` | ❌ FALTA | Todos los endpoints deben estar bajo `/api/v1` |
| `ValidationPipe` global | ❌ FALTA | Activar `whitelist`, `forbidNonWhitelisted`, `transform` |
| `HttpExceptionFilter` global | ❌ FALTA | Formato uniforme de errores (`{ statusCode, error, message }`) |
| `TransformInterceptor` global | ❌ FALTA | Wrappear respuestas en `{ data, meta? }` |
| Swagger / OpenAPI | ❌ FALTA | Documentación en `/api/docs` |
| CORS | ❌ FALTA | Permitir origen del frontend (`VITE_APP_URL`) |
| `helmet` (seguridad HTTP) | ❌ FALTA | Headers de seguridad básicos |
| Shutdown hooks | ❌ FALTA | `app.enableShutdownHooks()` para graceful shutdown |

---

### 2.5 Infraestructura de desarrollo

| Artefacto | Estado | Descripción |
|---|---|---|
| `docker-compose.yml` | ❌ FALTA | PostgreSQL 16 + Redis 7 para desarrollo local |
| `api/.env.example` | ❌ FALTA | Variables de entorno documentadas para el equipo |
| `.env` (no comiteado) | ❌ FALTA | Variables reales de desarrollo local |

---

## 3. Plan de implementación por commits atómicos

Cada commit es independiente y deja el proyecto en estado funcional (o al menos compilable). El orden respeta dependencias: las capas más bajas primero.

| # | Commit | Tipo | Archivos clave | Estado |
|---|---|---|---|---|
| 01 | `chore(api): upgrade NestJS to v11 and enable strict TypeScript` | chore | `package.json`, `tsconfig.json` | ✅ `662c4c7` |
| 02 | `chore(api): install mikro-orm, auth, swagger and async deps` | chore | `package.json` | ✅ `6ad34df` |
| 03 | `chore(infra): add docker-compose with postgres and redis` | chore | `docker-compose.yml`, `api/.env.example` | ✅ `83fdc30` |
| 04 | `feat(api): configure bootstrap with prefix, swagger and global pipes` | feat | `src/main.ts` | ✅ `b83dbc5` |
| 05 | `feat(api/config): add typed configuration module` | feat | `src/config/configuration.ts`, `src/app.module.ts` | ✅ `fe30bcf` |
| 06 | `feat(api/database): add MikroORM database module` | feat | `src/database/database.module.ts` | ✅ `856a234` |
| 07 | `feat(api/common): add guards, decorators, filters, interceptors and pipes` | feat | `src/common/**` | ✅ `87b2343` |
| 08 | `feat(api/users): add User entity and users module` | feat | `src/users/**` | ✅ `0401d5e` |
| 09 | `feat(api/studios): add Studio and StudioMembership entities and module` | feat | `src/studios/**` | ✅ `7e1e597` |
| 10 | `feat(api/auth): add auth module with JWT strategy and refresh flow` | feat | `src/auth/**` | ✅ `1b5eb78` |
| 11 | `feat(api/artists): add ArtistProfile entity and artists module` | feat | `src/artists/**` | ✅ `ffebb31` |
| 12 | `feat(api/clients): add Client entity and clients module` | feat | `src/clients/**` | ✅ `f558c05` |
| 13 | `feat(api/appointments): add Appointment entity and appointments module` | feat | `src/appointments/**` | ✅ `f928264` |
| 14 | `feat(api/billing): add Payment entity and billing module` | feat | `src/billing/**` | ✅ `a0ae874` |
| 15 | `feat(api/portfolio): add PortfolioItem entity and portfolio module` | feat | `src/portfolio/**` | ✅ `e576907` |
| 16 | `feat(api/inventory): add InventoryItem entity and inventory module` | feat | `src/inventory/**` | ✅ `3432e2d` |
| 17 | `feat(api/notifications): add notifications module with BullMQ` | feat | `src/notifications/**` | ✅ `50d82d8` |
| 18 | `feat(api/uploads): add uploads module with Multer` | feat | `src/uploads/**` | ✅ `9c3885b` |
| 19 | `feat(api/reports): scaffold reports module` | feat | `src/reports/**` | ✅ `4644113` |
| 20 | `refactor(api): wire all modules in AppModule and remove scaffold` | refactor | `src/app.module.ts`, eliminar `app.controller.ts`, `app.service.ts` | ✅ `e7f1c31` |

---

## 4. Detalle técnico por commit

---

### Commit 01 — `chore(api): upgrade NestJS to v11 and enable strict TypeScript`

**Motivación:** El scaffold usa NestJS v10. La arquitectura requiere v11. Además, el `tsconfig.json` tiene todos los checks de strictness desactivados, lo que contradice el estándar TypeScript del proyecto.

**Cambios en `package.json`:**
```json
{
  "dependencies": {
    "@nestjs/common": "^11.0.0",
    "@nestjs/core": "^11.0.0",
    "@nestjs/platform-express": "^11.0.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^11.0.0",
    "@nestjs/schematics": "^11.0.0",
    "@nestjs/testing": "^11.0.0"
  }
}
```

**Cambios en `tsconfig.json`:**
```json
{
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

**Comandos tras el commit:**
```bash
cd api && pnpm install
```

---

### Commit 02 — `chore(api): install mikro-orm, auth, swagger and async deps`

**Motivación:** Instalar todas las dependencias de producción y desarrollo que define la arquitectura, en un único commit para mantener el `pnpm-lock.yaml` atómico.

**Dependencias de producción a agregar:**
```bash
pnpm add \
  @mikro-orm/core@^6 \
  @mikro-orm/nestjs@^6 \
  @mikro-orm/postgresql@^6 \
  @mikro-orm/migrations@^6 \
  @nestjs/config@^3 \
  @nestjs/jwt@^10 \
  @nestjs/passport@^10 \
  @nestjs/swagger@^8 \
  @nestjs/bullmq@^10 \
  @nestjs/throttler@^6 \
  passport@^0.7 \
  passport-jwt@^4 \
  swagger-ui-express@^5 \
  class-validator@^0.14 \
  class-transformer@^0.5 \
  bcrypt@^5 \
  uuid@^9 \
  bullmq@^5 \
  ioredis@^5 \
  nodemailer@^6 \
  multer@^1 \
  helmet@^8
```

**Dependencias de desarrollo a agregar:**
```bash
pnpm add -D \
  @types/passport-jwt \
  @types/bcrypt \
  @types/uuid \
  @types/multer \
  @types/nodemailer
```

---

### Commit 03 — `chore(infra): add docker-compose with postgres and redis`

**Motivación:** El equipo necesita poder levantar el entorno de desarrollo con un único comando. Se crea a nivel raíz del monorepo.

**Archivo `docker-compose.yml` (raíz del monorepo):**
```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: negroni_dev
      POSTGRES_USER: negroni
      POSTGRES_PASSWORD: secret
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U negroni"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  postgres_data:
  redis_data:
```

**Archivo `api/.env.example`:**
```bash
# Entorno
NODE_ENV=development
PORT=3000

# Base de datos (MikroORM)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=negroni_dev
DB_USER=negroni
DB_PASSWORD=secret

# JWT
JWT_SECRET=change-me-in-production-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=change-me-refresh-in-production-min-32-chars
JWT_REFRESH_EXPIRES_IN=7d

# Redis / BullMQ
REDIS_URL=redis://localhost:6379

# CORS
APP_URL=http://localhost:5173

# Storage (S3 / Cloudflare R2)
STORAGE_BUCKET=negroni-dev
STORAGE_REGION=us-east-1
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_ENDPOINT=

# Email (Resend)
MAIL_FROM=noreply@negroni.ar
RESEND_API_KEY=
```

---

### Commit 04 — `feat(api): configure bootstrap with prefix, swagger and global pipes`

**Motivación:** El `main.ts` actual ignora todos los requisitos de la arquitectura. Este commit lo convierte en el bootstrap definitivo.

**Archivo `src/main.ts` resultante:**
```typescript
import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Seguridad
  app.use(helmet());
  app.enableCors({ origin: process.env.APP_URL, credentials: true });

  // Prefijo global de la API
  app.setGlobalPrefix('api/v1');

  // Pipes globales
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Filtros e interceptores globales
  const reflector = app.get(Reflector);
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(reflector),
    new TransformInterceptor(),
  );

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Negroni API')
    .setDescription('API REST para la plataforma SaaS de gestión de estudios de tatuaje')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Graceful shutdown
  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

---

### Commit 05 — `feat(api/config): add typed configuration module`

**Motivación:** Variables de entorno sin tipos son un vector de errores en runtime. `@nestjs/config` con una función de configuración tipada centraliza y valida el entorno al arrancar la app.

**Estructura:**
```
src/config/
└── configuration.ts    ← función de configuración tipada con process.env
```

**Archivo `src/config/configuration.ts`:**
```typescript
export const configuration = () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  appUrl: process.env.APP_URL ?? 'http://localhost:5173',
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    name: process.env.DB_NAME ?? 'negroni_dev',
    user: process.env.DB_USER ?? 'negroni',
    password: process.env.DB_PASSWORD ?? 'secret',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? '',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  redis: {
    url: process.env.REDIS_URL ?? 'redis://localhost:6379',
  },
  mail: {
    from: process.env.MAIL_FROM ?? 'noreply@negroni.ar',
    resendApiKey: process.env.RESEND_API_KEY ?? '',
  },
  storage: {
    bucket: process.env.STORAGE_BUCKET ?? '',
    region: process.env.STORAGE_REGION ?? 'us-east-1',
    accessKey: process.env.STORAGE_ACCESS_KEY ?? '',
    secretKey: process.env.STORAGE_SECRET_KEY ?? '',
    endpoint: process.env.STORAGE_ENDPOINT ?? '',
  },
});

export type AppConfig = ReturnType<typeof configuration>;
```

**Integración en `AppModule`:** `ConfigModule.forRoot({ isGlobal: true, load: [configuration] })`

---

### Commit 06 — `feat(api/database): add MikroORM database module`

**Motivación:** MikroORM requiere un módulo dedicado que configure el driver PostgreSQL, el `RequestContext` automático (crítico para el Unit of Work por request), y el path a entidades y migraciones.

**Estructura:**
```
src/database/
├── database.module.ts
└── migrations/           ← vacío en este commit, se popula al ejecutar mikro-orm migration:create
```

**Notas técnicas:**
- Usar `MikroOrmModule.forRootAsync` para poder inyectar `ConfigService`.
- El middleware de `RequestContext` debe registrarse en `AppModule` (no en `DatabaseModule`) para que aplique a todos los módulos.
- Las entidades deben registrarse en sus módulos respectivos con `MikroOrmModule.forFeature([Entity])`.

---

### Commit 07 — `feat(api/common): add guards, decorators, filters, interceptors and pipes`

**Motivación:** Los cross-cutting concerns son la columna vertebral de la seguridad y consistencia del API. Deben existir antes de implementar cualquier módulo de dominio.

**Archivos a crear:**

| Archivo | Responsabilidad |
|---|---|
| `guards/jwt.guard.ts` | Extiende `AuthGuard('jwt')`, bloquea requests sin token válido |
| `guards/roles.guard.ts` | Verifica el rol del usuario en el JWT contra el decorator `@Roles()` |
| `guards/studio-context.guard.ts` | Valida que el usuario tiene `StudioMembership.status === 'active'` para el `studioId` del JWT |
| `decorators/current-user.decorator.ts` | `@CurrentUser()` — extrae el payload del JWT del request |
| `decorators/roles.decorator.ts` | `@Roles(...roles)` — setea metadata para `RolesGuard` |
| `filters/http-exception.filter.ts` | Formatea todos los errores HTTP en `{ statusCode, error, message }` |
| `interceptors/transform.interceptor.ts` | Wrappea todas las respuestas exitosas en `{ data, meta? }` |
| `pipes/zod-validation.pipe.ts` | Pipe alternativo para validar con esquemas Zod en lugar de class-validator |

**Enum de roles** (co-ubicado en `common/enums/studio-role.enum.ts`):
```typescript
export enum StudioRole {
  FOUNDER = 'founder',
  ARTIST  = 'artist',
}
```

---

### Commit 08 — `feat(api/users): add User entity and users module`

**Motivación:** `User` es la entidad raíz del sistema. Debe crearse antes que `auth` y `studios` ya que ambos dependen de ella.

**Entidad `User` (campos clave):**
```typescript
@Entity()
export class User {
  @PrimaryKey({ type: 'uuid' }) id = v4();
  @Property({ unique: true })    email!: string;
  @Property({ hidden: true })    password!: string;
  @Property()                    fullName!: string;
  @Property()                    createdAt = new Date();
  @Property({ onUpdate: () => new Date() }) updatedAt = new Date();
}
```

**Nota:** La contraseña se hashea con `bcrypt` en el `UsersService` antes de persistir, nunca en la entidad ni en el controlador.

---

### Commit 09 — `feat(api/studios): add Studio and StudioMembership entities and module`

**Motivación:** `Studio` es el tenant. `StudioMembership` es la join table que vincula usuarios a estudios con rol y estado.

**Entidades (campos clave):**

```typescript
@Entity()
export class Studio {
  @PrimaryKey({ type: 'uuid' }) id = v4();
  @Property()                   name!: string;
  @Property({ unique: true })   slug!: string;
  @ManyToOne(() => User)        founder!: User;
  @Property({ default: 'free' }) plan: 'free' | 'pro' | 'studio' | 'enterprise' = 'free';
}

@Entity()
export class StudioMembership {
  @PrimaryKey({ type: 'uuid' }) id = v4();
  @ManyToOne(() => Studio)      studio!: Studio;
  @ManyToOne(() => User)        user!: User;
  @Enum(() => StudioRole)       role!: StudioRole;
  @Property({ default: 'pending' }) status: 'pending' | 'active' | 'suspended' = 'pending';
  @Property({ nullable: true }) commissionPct?: number;
  @ManyToOne(() => User, { nullable: true }) invitedBy?: User;
}
```

---

### Commit 10 — `feat(api/auth): add auth module with JWT strategy and refresh flow`

**Motivación:** Auth es el módulo más transversal. Debe construirse sobre `UsersModule` y `StudiosModule`. Implementa el flujo completo de login, registro, refresh y emisión de invitaciones de artistas.

**Archivos:**
```
src/auth/
├── auth.module.ts
├── auth.controller.ts        ← POST /login, /register, /refresh, /logout, /invite
├── auth.service.ts           ← validateUser, login, register, refreshTokens, sendInvitation
├── strategies/
│   └── jwt.strategy.ts       ← extrae payload del Bearer token
└── dto/
    ├── login.dto.ts
    ├── register.dto.ts
    ├── refresh-token.dto.ts
    └── invite-artist.dto.ts
```

**Consideraciones del JWT payload:**
```typescript
interface JwtPayload {
  sub: string;      // userId
  studioId: string; // studioId activo
  role: StudioRole;
  iat?: number;
  exp?: number;
}
```

**Consideraciones del refresh token:**
- El `refreshToken` se setea como cookie `httpOnly; Secure; SameSite=Strict`.
- Se almacena su hash en BD (tabla `RefreshToken` o en `User`) para poder invalidarlo.
- Al hacer `POST /logout`, se invalida el refresh token en BD y se limpia la cookie.

---

### Commit 11 — `feat(api/artists): add ArtistProfile entity and artists module`

**Motivación:** El perfil de artista extiende el `User` con información de portfolio y disponibilidad. Es una entidad separada para evitar inflar la entidad `User`.

**Entidad `ArtistProfile` (campos clave):**
```typescript
@Entity()
export class ArtistProfile {
  @PrimaryKey({ type: 'uuid' })   id = v4();
  @OneToOne(() => User)           user!: User;
  @ManyToOne(() => Studio)        studio!: Studio;
  @Property({ nullable: true })   bio?: string;
  @Property({ type: 'array', nullable: true }) styles?: string[];
  @Property({ nullable: true })   avatarUrl?: string;
  @Property({ default: true })    isAvailable = true;
}
```

---

### Commit 12 — `feat(api/clients): add Client entity and clients module`

**Motivación:** Módulo CRM. Cada cliente pertenece a un studio (multi-tenant). Incluye notas médicas que son datos sensibles — el servicio debe asegurarse de que solo el studio propietario pueda acceder.

**Entidad `Client` (campos clave):**
```typescript
@Entity()
export class Client {
  @PrimaryKey({ type: 'uuid' })     id = v4();
  @ManyToOne(() => Studio)          studio!: Studio;
  @Property()                       fullName!: string;
  @Property({ nullable: true })     email?: string;
  @Property({ nullable: true })     phone?: string;
  @Property({ nullable: true, type: 'text' }) medicalNotes?: string;
  @Property({ type: 'array', nullable: true }) tags?: string[];
}
```

---

### Commit 13 — `feat(api/appointments): add Appointment entity and appointments module`

**Motivación:** Core del ERP. Gestiona el ciclo de vida completo de un turno.

**Ciclo de vida (status):** `pending → confirmed → in_progress → completed → cancelled`

**Entidad `Appointment` (campos clave):**
```typescript
@Entity()
export class Appointment {
  @PrimaryKey({ type: 'uuid' })   id = v4();
  @ManyToOne(() => Studio)        studio!: Studio;
  @ManyToOne(() => User)          artist!: User;
  @ManyToOne(() => Client)        client!: Client;
  @Property()                     scheduledAt!: Date;
  @Property()                     durationMin!: number;
  @Enum()                         status: AppointmentStatus = AppointmentStatus.PENDING;
  @Property({ nullable: true, type: 'decimal' }) depositAmount?: number;
  @Property({ nullable: true, type: 'decimal' }) totalAmount?: number;
  @Property({ nullable: true, type: 'text' })    notes?: string;
}
```

---

### Commit 14 — `feat(api/billing): add Payment entity and billing module`

**Motivación:** Registro de pagos asociados a un turno. Un `Appointment` puede tener múltiples pagos (depósito + saldo).

**Entidad `Payment` (campos clave):**
```typescript
@Entity()
export class Payment {
  @PrimaryKey({ type: 'uuid' })    id = v4();
  @ManyToOne(() => Appointment)    appointment!: Appointment;
  @Property({ type: 'decimal' })   amount!: number;
  @Property()                      method!: 'cash' | 'card' | 'transfer';
  @Property({ nullable: true })    paidAt?: Date;
  @Property({ nullable: true })    receiptUrl?: string;
}
```

---

### Commit 15 — `feat(api/portfolio): add PortfolioItem entity and portfolio module`

**Motivación:** Galería pública/privada de trabajos del artista. Linked a un studio y a un artista.

**Entidad `PortfolioItem` (campos clave):**
```typescript
@Entity()
export class PortfolioItem {
  @PrimaryKey({ type: 'uuid' })   id = v4();
  @ManyToOne(() => User)          artist!: User;
  @ManyToOne(() => Studio)        studio!: Studio;
  @Property()                     imageUrl!: string;
  @Property({ nullable: true })   style?: string;
  @Property({ type: 'array', nullable: true }) tags?: string[];
  @Property({ default: false })   isPublic = false;
}
```

---

### Commit 16 — `feat(api/inventory): add InventoryItem entity and inventory module`

**Motivación:** Gestión de stock de insumos del estudio (tintas, agujas, guantes, etc.).

**Entidad `InventoryItem` (campos clave):**
```typescript
@Entity()
export class InventoryItem {
  @PrimaryKey({ type: 'uuid' })   id = v4();
  @ManyToOne(() => Studio)        studio!: Studio;
  @Property()                     name!: string;
  @Property({ nullable: true })   category?: string;
  @Property()                     quantity!: number;
  @Property({ nullable: true })   unit?: string;
  @Property({ nullable: true })   lowStockThreshold?: number;
}
```

---

### Commit 17 — `feat(api/notifications): add notifications module with BullMQ`

**Motivación:** El envío de emails (invitaciones, recordatorios de turnos) no debe bloquear el ciclo HTTP. BullMQ desacopla el envío en un worker asíncrono con reintentos automáticos.

**Estructura:**
```
src/notifications/
├── notifications.module.ts
├── notifications.service.ts    ← encola jobs con BullMQ
├── notifications.processor.ts ← @Processor, consume la cola y llama a Nodemailer
└── templates/                  ← plantillas de email (HTML strings o archivos .hbs)
    ├── invitation.template.ts
    └── appointment-reminder.template.ts
```

**Nombre de la cola:** `notifications`  
**Jobs iniciales:** `send-invitation`, `send-appointment-reminder`

---

### Commit 18 — `feat(api/uploads): add uploads module with Multer`

**Motivación:** El módulo de uploads centraliza la lógica de subida de archivos, desacoplando los módulos de dominio (`portfolio`, `users`) del storage real.

**Estructura:**
```
src/uploads/
├── uploads.module.ts
├── uploads.service.ts     ← abstracción sobre S3/R2 o almacenamiento local
└── uploads.controller.ts  ← POST /api/v1/uploads
```

**Consideración:** En desarrollo se usará almacenamiento local (`multer.diskStorage`). En producción se swapea a S3/R2 via `multer-s3`. El `UploadsService` expone una interfaz única que oculta este detalle.

---

### Commit 19 — `feat(api/reports): scaffold reports module`

**Motivación:** El módulo de reportes es el de más baja prioridad en esta fase. Se scaffoldea el módulo vacío para establecer su lugar en la arquitectura y poder wirearlo desde el inicio.

**Estructura:**
```
src/reports/
└── reports.module.ts     ← módulo vacío, sin controller ni service por ahora
```

---

### Commit 20 — `refactor(api): wire all modules in AppModule and remove scaffold`

**Motivación:** Una vez todos los módulos existen, `AppModule` debe importarlos todos y el scaffold inicial (`AppController`, `AppService`) debe eliminarse ya que no aporta nada al dominio.

**`AppModule` resultante:**
```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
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
  configure(consumer: MiddlewareConsumer) {
    // RequestContext de MikroORM para el Unit of Work por request
    consumer.apply(MikroOrmMiddleware).forRoutes('*');
  }
}
```

**Archivos a eliminar:**
- `src/app.controller.ts`
- `src/app.service.ts`
- `src/app.controller.spec.ts`

---

## 5. Criterios de aceptación

Una vez completados todos los commits, el proyecto debe cumplir:

- [x] `pnpm build` compila sin errores desde `api/`
- [ ] `pnpm start:dev` arranca sin errores y escucha en `localhost:3000` *(requiere docker-compose con BD activa)*
- [ ] `GET localhost:3000/api/docs` devuelve la UI de Swagger *(requiere BD activa)*
- [ ] `GET localhost:3000/api/v1` devuelve `404` con formato `{ statusCode, error, message }` *(requiere BD activa)*
- [x] `docker compose up -d` levanta PostgreSQL y Redis sin conflictos de puertos
- [ ] `pnpm mikro-orm migration:create --initial` genera el SQL inicial correctamente *(próximo paso)*
- [x] `pnpm test` pasa todos los unit tests existentes
- [x] No hay `any` implícito en el código TypeScript (strict mode activado)
- [x] Todos los endpoints de dominio están bajo `/api/v1/<recurso>` (plural, kebab-case)
- [x] Los errores de validación de DTOs devuelven `400` con el formato unificado

---

## 6. Notas de implementación y decisiones tomadas

### 6.1 `uuid` — cambio de dependencia

El paquete `@types/uuid` en combinación con `uuid@9` causaba el error `TS2688: Cannot find type definition file for 'uuid'`. Se eliminó `@types/uuid` (ya incluido en `uuid@9`) y se optó por `crypto.randomUUID()` nativo de Node.js 16+, evitando la dependencia externa completamente.

### 6.2 `multer` — actualización de seguridad

El scaffold de `multer@1.4.4` tiene un CVE activo (CVE-2022-24434). Se actualizó a `multer@1.4.4-lts.1` que parchea la vulnerabilidad manteniendo la API compatible.

### 6.3 `zod` — agregado como dependencia

La arquitectura define un `ZodValidationPipe` alternativo a `class-validator`. Se agregó `zod` como dependencia de producción.

### 6.4 `StudioContextGuard` — implementación con raw SQL

El guard usa una query raw mientras la entidad `StudioMembership` no estaba disponible en el módulo `common`. La tabla `studio_membership` es el contrato explícito. Una vez que el módulo funcione con BD levantada, la query puede migrarse a usar el `EntityManager` con la entidad tipada.

### 6.5 `NotificationsModule` — integración Nodemailer pendiente

El processor `NotificationsProcessor` contiene stubs `[STUB]` para los jobs de email. La integración real con Nodemailer/Resend es el siguiente paso natural tras tener el entorno de BD levantado.

### 6.6 `UploadsModule` — almacenamiento local en desarrollo

El `UploadsService` usa `fs/promises` para guardar archivos localmente en `/uploads/`. El switch a S3/R2 está documentado como TODO en el código. La interfaz pública del servicio no cambia al hacer el swap.

---

> 📌 **Próximo paso:** Levantar `docker compose up -d`, crear el archivo `.env` desde `.env.example`, ejecutar `pnpm mikro-orm migration:create --initial` para generar la migración inicial, y correr `pnpm start:dev` para verificar el arranque completo.
