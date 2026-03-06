---
name: api-backend
description: >
  Skill for building and extending the Negroni backend API (api/).
  Use this skill when creating NestJS modules, controllers, services, guards, entities,
  DTOs, migrations, background jobs, or any backend infrastructure.
  Activates for tasks like: scaffold a resource, add an endpoint, create an entity,
  write a migration, protect a route, add a background job, configure MikroORM.
  Stack: NestJS 11 · MikroORM 6 · PostgreSQL 16 · TypeScript 5 strict · Passport JWT · BullMQ · Zod.
  Architecture: Hexagonal (Ports & Adapters) — domain / application / infrastructure per module.
compatibility: Requires Node.js >= 20, pnpm >= 9, Docker (postgres:16-alpine + redis:7-alpine). All commands run from api/.
metadata:
  author: negroni-team
  version: "2.0"
---

# Negroni API — Backend Skill

## When to use this skill

Use this skill for **any task involving `api/src/`**: creating or editing modules, entities,
controllers, services, guards, DTOs, migrations, background jobs, or NestJS config.

For detailed code templates see [references/REFERENCE.md](references/REFERENCE.md).
For MikroORM entity and migration patterns see [references/mikro-orm.md](references/mikro-orm.md).

---

## Project layout

```
api/
├── src/
│   ├── main.ts                    ← Bootstrap (helmet, CORS, Swagger, pipes, filters)
│   ├── app.module.ts              ← Root module (wires all, applies MikroOrmMiddleware)
│   ├── config/
│   │   └── configuration.ts       ← Typed env config + AppConfig type
│   ├── database/
│   │   ├── database.module.ts     ← MikroORM forRootAsync
│   │   └── migrations/            ← Generated migration files
│   ├── common/
│   │   ├── domain/                ← UseCase<TIn,TOut> interface + DomainEntity base class
│   │   ├── decorators/            ← @CurrentUser(), @Roles()
│   │   ├── guards/                ← JwtGuard, RolesGuard, StudioContextGuard
│   │   ├── filters/               ← HttpExceptionFilter, AllExceptionsFilter
│   │   ├── interceptors/          ← TransformInterceptor
│   │   ├── pipes/                 ← ZodValidationPipe
│   │   └── enums/                 ← StudioRole
│   ├── <domain>/                  ← Hexagonal module layout (see below)
│   │   ├── domain/
│   │   │   ├── <entity>.entity.ts          ← Pure TS domain class, extends DomainEntity
│   │   │   ├── <entity>.repository.port.ts ← IXxxRepository interface + XXX_REPOSITORY Symbol
│   │   │   └── <entity>.exceptions.ts      ← Domain-specific NestJS exceptions
│   │   ├── application/
│   │   │   └── use-cases/
│   │   │       └── <verb>-<entity>.use-case.ts ← @Injectable(), implements UseCase<TIn,TOut>
│   │   ├── infrastructure/
│   │   │   ├── persistence/
│   │   │   │   ├── entities/
│   │   │   │   │   └── <entity>-orm.entity.ts ← MikroORM @Entity(), XxxOrmEntity suffix
│   │   │   │   ├── <entity>.mapper.ts         ← XxxMapper.toDomain() / toOrm() static methods
│   │   │   │   └── mikroorm-<entity>.repository.ts ← implements IXxxRepository
│   │   │   └── http/
│   │   │       ├── <domain>.controller.ts
│   │   │       └── dto/
│   │   ├── <domain>.module.ts     ← forFeature + token bindings + use case providers
│   │   └── <domain>.service.ts    ← Thin facade (only if backward compat needed)
│   └── notifications/             ← BullMQ queue + processor
├── mikro-orm.config.ts            ← CLI config for pnpm mikro-orm migration:*
└── .env                           ← Local env (not committed)
```

---

## Code rules (non-negotiable)

1. **PK**: always `crypto.randomUUID()` — never `uuid` package, never `@PrimaryGeneratedColumn`.
2. **Domain entities**: pure TypeScript class extending `DomainEntity` from `@/common/domain`. Zero ORM decorators.
3. **ORM entities**: `XxxOrmEntity` suffix, live only in `infrastructure/persistence/entities/`. Use `@/` alias imports.
4. **Repository ports**: `IXxxRepository` interface + `XXX_REPOSITORY = Symbol(...)` token, both in `domain/xxx.repository.port.ts`.
5. **Repository impls**: `MikroOrmXxxRepository implements IXxxRepository` in `infrastructure/persistence/`.
6. **Use cases**: `@Injectable()` class with `execute()` method. Inject port via `@Inject(TOKEN)`. Implement `UseCase<TIn, TOut>`.
7. **Module binding**: `{ provide: XXX_REPOSITORY, useClass: MikroOrmXxxRepository }` in providers. Export the token if consumed externally.
8. **MikroORM driver**: `driver: PostgreSqlDriver` must appear at BOTH the `forRootAsync` root level AND inside `useFactory` return.
9. **Feature modules**: never `exports: [MikroOrmModule]` — causes `UnknownExportException`.
10. **Config**: all secrets via `ConfigService<AppConfig>` — never `process.env` directly.
11. **pnpm only**: `cd api && pnpm add <pkg>` — never from repo root.
12. **Multi-tenancy**: all domain entities must have a `studioId` field. Never return data from another studio.
13. **Exceptions**: use NestJS built-ins — never throw raw `Error`. Define per-domain exceptions in `domain/<entity>.exceptions.ts`.

---

## Step-by-step: scaffolding a new hexagonal resource

1. **Domain layer**:
   - `domain/<entity>.entity.ts` — pure TS class extending `DomainEntity`
   - `domain/<entity>.repository.port.ts` — `IXxxRepository` interface + `XXX_REPOSITORY` Symbol
   - `domain/<entity>.exceptions.ts` — `XxxNotFoundException`, etc.

2. **Application layer**:
   - `application/use-cases/<verb>-<entity>.use-case.ts` — one file per use case

3. **Infrastructure/persistence**:
   - `infrastructure/persistence/entities/<entity>-orm.entity.ts` — MikroORM `@Entity()`, `XxxOrmEntity`
   - `infrastructure/persistence/<entity>.mapper.ts` — `XxxMapper.toDomain()` / `toOrm()` static methods
   - `infrastructure/persistence/mikroorm-<entity>.repository.ts` — implements `IXxxRepository`

4. **Infrastructure/http**:
   - `infrastructure/http/<domain>.controller.ts` — `@UseGuards(JwtGuard, StudioContextGuard)`, `@CurrentUser()`
   - `infrastructure/http/dto/create-<entity>.dto.ts` — class-validator decorators

5. **Module**:
   - `<domain>.module.ts` — `forFeature([XxxOrmEntity])`, `{ provide: XXX_REPOSITORY, useClass: MikroOrmXxxRepository }`, providers list for all use cases

6. Import the new module in `app.module.ts`.
7. Run `pnpm mikro-orm migration:create` to generate the schema delta.

See [REFERENCE.md](references/REFERENCE.md) for full templates.

## Step-by-step: protecting a route

1. Apply `@UseGuards(JwtGuard)` for authentication.
2. Add `@UseGuards(JwtGuard, RolesGuard)` + `@Roles(StudioRole.FOUNDER)` for role restriction.
3. Add `@UseGuards(JwtGuard, StudioContextGuard)` to verify active studio membership.
4. Use `@CurrentUser() user: JwtPayload` to access `sub`, `studioId`, `role` in the handler.

## Step-by-step: adding a background job

1. Define the job type in `notifications.constants.ts` (`NotificationJob` enum).
2. Add payload interface in `notifications.constants.ts`.
3. Add enqueue method in `NotificationsService`.
4. Add handler in `NotificationsProcessor` via `@Process(NotificationJob.MY_JOB)`.
5. Inject `NotificationsService` in the domain service that triggers the job.

See [REFERENCE.md](references/REFERENCE.md#notifications) for templates.

---

## Commands (always run from `api/`)

```bash
pnpm start:dev                              # Dev server → http://localhost:3001
pnpm build                                  # tsc + nest build
pnpm mikro-orm migration:create --initial   # First migration (full schema)
pnpm mikro-orm migration:create             # Incremental migration after entity changes
pnpm mikro-orm migration:up                 # Apply pending migrations
```

## Infrastructure

```bash
# From monorepo root:
docker compose up -d   # Start postgres:16-alpine (:5432) + redis:7-alpine (:6379)
```

Swagger UI available at `http://localhost:3001/api/docs` when running in dev mode.
