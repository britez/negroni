---
applyTo: "api/**"
---

# API — Backend Instructions (NestJS 11 + MikroORM 6 + TypeScript)

## Tech Stack

| Tool | Version | Notes |
|---|---|---|
| NestJS | ^11 | Modules, controllers, services, guards, interceptors, pipes |
| MikroORM | ^6 | ORM with Unit of Work. `forRootAsync` + `forFeature` pattern |
| PostgreSQL | 16 | Via `@mikro-orm/postgresql` driver |
| TypeScript | ^5 | Strict mode fully enabled |
| Passport.js + JWT | ^10 / ^4 | Access token (Bearer) + refresh token (httpOnly cookie) |
| BullMQ + Redis | ^5 / 7 | Background jobs via `@nestjs/bullmq` |
| Zod | latest | `ZodValidationPipe` for body validation |
| class-validator | ^0.14 | `ValidationPipe` decorators on DTOs |
| Swagger | ^8 | `@nestjs/swagger` at `/api/docs` |

## Project entry points

- `api/src/main.ts` — Bootstrap: helmet, CORS, prefix `api/v1`, pipes, filters, Swagger
- `api/src/app.module.ts` — Root module, imports the 4 layer modules, applies `MikroOrmMiddleware`
- `api/src/config/config-core.module.ts` — Layer: config. ConfigModule (global), MikroORM root, BullMQ root, ThrottlerModule
- `api/src/config/configuration.ts` — Typed env config factory + `AppConfig` type
- `api/src/domain.module.ts` — Layer: domain. Empty boundary module (domain is pure TypeScript)
- `api/src/application.module.ts` — Layer: application. All use cases + AuthService + notifications
- `api/src/infrastructure/persistence.module.ts` — Sub-layer: persistence. All ORM entities + repository bindings
- `api/src/infrastructure.module.ts` — Layer: infrastructure. All controllers + JwtStrategy + persistence
- `api/mikro-orm.config.ts` — CLI config for `pnpm mikro-orm migration:*`

## Module architecture (layer-based)

```
AppModule
├── ConfigCoreModule    ← ConfigModule.forRoot (global) + MikroORM root + BullMQ root + Throttler
├── DomainModule        ← Empty. Pure-TS boundary: entities, ports, exceptions (no NestJS providers)
├── ApplicationModule   ← All use cases + AuthService + NotificationsService
│   └── imports: PersistenceModule, JwtModule, PassportModule, BullModule.registerQueue
└── InfrastructureModule ← All controllers + JwtStrategy + UploadsService
    └── imports: ApplicationModule (transitive: PersistenceModule)
```

### Dependency rule (module graph)

```
ConfigCoreModule (global)
        ↓
PersistenceModule   ←── standalone, imported by ApplicationModule
        ↓
ApplicationModule   ←── use cases consume repository port tokens
        ↓
InfrastructureModule ←── controllers consume use cases
```

Inner layers never import from outer layers. `InfrastructureModule` NEVER imports from `DomainModule`.
`ApplicationModule` NEVER imports from `InfrastructureModule`.

## Bounded context folder structure (hexagonal — canonical)

```
api/src/<context>/
├── domain/
│   ├── <entity>.entity.ts              ← Pure TS class extending DomainEntity (no ORM decorators)
│   ├── <entity>.repository.port.ts     ← IXxxRepository interface + XXX_REPOSITORY Symbol
│   └── <entity>.exceptions.ts          ← XxxNotFoundException, XxxConflictException
├── application/
│   └── use-cases/
│       └── <verb>-<entity>.use-case.ts ← @Injectable(), @Inject(TOKEN), implements UseCase<TIn,TOut>
└── infrastructure/
    ├── persistence/
    │   ├── entities/
    │   │   └── <entity>-orm.entity.ts  ← MikroORM @Entity(), XxxOrmEntity suffix
    │   ├── <entity>.mapper.ts          ← static toDomain(orm) / toOrm(domain)
    │   └── mikroorm-<entity>.repository.ts ← implements IXxxRepository
    └── http/
        ├── <context>.controller.ts
        └── dto/
            ├── create-<entity>.dto.ts
            └── update-<entity>.dto.ts
```

> **No `<context>.module.ts`** — each bounded context no longer has its own NestJS module.
> Providers are registered in `PersistenceModule` (repos) and `ApplicationModule` (use cases).
> Controllers are registered in `InfrastructureModule`.

## Domain entities

- Extend `DomainEntity` from `@/common/domain` (provides `id`, `createdAt`, `updatedAt`)
- Pure TypeScript — zero MikroORM decorators, zero `@ApiProperty`, zero `class-validator`
- Constructor receives all fields explicitly (required by strict TS)
- Multi-tenant entities: `studioId: string` as constructor param

```ts
import { DomainEntity } from '@/common/domain';

export class MyEntity extends DomainEntity {
  constructor(
    id: string,
    public readonly studioId: string,
    public name: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
```

## ORM entities (`XxxOrmEntity`)

- File: `infrastructure/persistence/entities/<entity>-orm.entity.ts`
- Class name: `XxxOrmEntity` suffix (e.g. `ClientOrmEntity`)
- All MikroORM decorators live here — never in `domain/`
- Always include explicit FK column alongside `@ManyToOne` relation
- Import cross-module ORM entities via `@/` path alias

```ts
@Entity({ tableName: 'my_entity' })
export class MyEntityOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @Property()
  studioId!: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
```

## Repository ports

- File: `domain/<entity>.repository.port.ts`
- Exports `IXxxRepository` interface + `XXX_REPOSITORY = Symbol('IXxxRepository')` token
- Never exports ORM or NestJS types

## Use cases

- File: `application/use-cases/<verb>-<entity>.use-case.ts`
- `@Injectable()` class implementing `UseCase<TInput, TOutput>` from `@/common/domain`
- `@Inject(XXX_REPOSITORY)` — never inject `EntityManager` directly
- Single `execute(input)` method — keep focused

## Guards & Decorators

| Guard / Decorator | Where to use |
|---|---|
| `@UseGuards(JwtGuard)` | Any authenticated endpoint |
| `@UseGuards(JwtGuard, RolesGuard)` | Role-protected endpoint |
| `@Roles(StudioRole.FOUNDER)` | Restrict to studio founders |
| `@UseGuards(JwtGuard, StudioContextGuard)` | Validate active studio membership |
| `@CurrentUser()` | Extract `JwtPayload` from request in controller param |

## DTOs

- Use `class-validator` decorators for `ValidationPipe` (standard NestJS pattern)
- Use Zod schemas + `ZodValidationPipe` only when complex conditional validation is needed
- Never put business logic inside DTOs

## Response shape

All responses are wrapped by `TransformInterceptor`:
```json
{ "data": <payload> }
```
Or with pagination:
```json
{ "data": [...], "meta": { "total": 100, "page": 1, "limit": 20 } }
```

## Authentication flow

- `POST /api/v1/auth/register` — creates User + Studio + StudioMembership (FOUNDER)
- `POST /api/v1/auth/login` — returns `{ data: { accessToken } }`, sets `refreshToken` httpOnly cookie
- `POST /api/v1/auth/refresh` — reads cookie, returns new `accessToken`
- `POST /api/v1/auth/logout` — clears cookie

## Multi-tenancy rules

- All domain routes are scoped under `/studios/:studioId/`
- `StudioContextGuard` validates the requesting user has an `active` `StudioMembership` for that studio
- Never expose data from other studios — always filter by `studioId`

## MikroORM patterns

- `driver: PostgreSqlDriver` must appear **both** at the root level of `forRootAsync` AND inside `useFactory` return
- `MikroOrmModule.forFeature([XxxOrmEntity])` — registered in `PersistenceModule`, never inside bounded context folders
- Use `RequestContext` (via `MikroOrmMiddleware`) — never create a new `EntityManager` manually
- Migrations path: `src/database/migrations/`
- Repository binding: `{ provide: XXX_REPOSITORY, useClass: MikroOrmXxxRepository }` in `PersistenceModule`
- Adding a new bounded context: add ORM entity to `PersistenceModule.forFeature`, add repo binding + export there, add use cases to `ApplicationModule`, add controller to `InfrastructureModule`

## Error handling

- `HttpExceptionFilter` — formats HTTP errors as `{ statusCode, error, message, path, timestamp }`
- `AllExceptionsFilter` — catches unexpected errors, returns 500
- Never throw raw `Error` from services — use NestJS built-in exceptions (`NotFoundException`, `BadRequestException`, etc.)

## Notifications / Background jobs

- Queue name: `'notifications'` (constant from `notifications.constants.ts`)
- Always use `NotificationsService` to enqueue jobs — never inject `Queue` directly in domain services
- Job types: `NotificationJob.SEND_INVITATION`, `NotificationJob.SEND_APPOINTMENT_REMINDER`

## Commands (run from `api/` directory)

```bash
pnpm start:dev                              # Dev server with watch mode (port 3001)
pnpm build                                  # tsc + nest build
pnpm start:prod                             # Run compiled dist/
pnpm mikro-orm migration:create --initial   # Generate initial migration
pnpm mikro-orm migration:create             # Generate incremental migration
pnpm mikro-orm migration:up                 # Apply pending migrations
```

## Do not

- Do not use `@nestjs/typeorm` or `@nestjs/mongoose` — this project uses MikroORM exclusively
- Do not use `uuid` package for PKs — use `crypto.randomUUID()` (Node.js 16+ native)
- Do not export `MikroOrmModule` from any module — it causes `UnknownExportException`
- Do not put `driver` only inside `useFactory` — it must also be at the root level of `forRootAsync`
- Do not inject `Queue` directly in domain services — use `NotificationsService`
- Do not hardcode secrets — all config comes from `ConfigService<AppConfig>`
- Do not install packages at the monorepo root — always `cd api && pnpm add <pkg>`
- Do not use `npm` or `yarn` — always `pnpm`
- Do not add ORM decorators (`@Entity`, `@PrimaryKey`, `@Property`) to domain entities — only in `XxxOrmEntity`
- Do not inject `EntityManager` directly in use cases — inject the repository port via `@Inject(TOKEN)`
- Do not import from `infrastructure/` inside `domain/` or `application/` layers — respect the dependency rule
- Do not use a thin `XxxService` facade in new code — controllers inject use cases directly
- Do not create a `<context>.module.ts` inside a bounded context folder — the layer modules are the NestJS module boundary
- Do not import `ApplicationModule` from `PersistenceModule` — this would create a circular dependency
- Do not import `InfrastructureModule` from `ApplicationModule` — only InfrastructureModule imports ApplicationModule
