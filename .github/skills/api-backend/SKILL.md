---
name: api-backend
description: >
  Skill for building and extending the Negroni backend API (api/).
  Use this skill when creating NestJS modules, controllers, services, guards, entities,
  DTOs, migrations, background jobs, or any backend infrastructure.
  Activates for tasks like: scaffold a resource, add an endpoint, create an entity,
  write a migration, protect a route, add a background job, configure MikroORM.
  Stack: NestJS 11 · MikroORM 6 · PostgreSQL 16 · TypeScript 5 strict · Passport JWT · BullMQ · Zod.
compatibility: Requires Node.js >= 20, pnpm >= 9, Docker (postgres:16-alpine + redis:7-alpine). All commands run from api/.
metadata:
  author: negroni-team
  version: "1.0"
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
│   │   ├── decorators/            ← @CurrentUser(), @Roles()
│   │   ├── guards/                ← JwtGuard, RolesGuard, StudioContextGuard
│   │   ├── filters/               ← HttpExceptionFilter, AllExceptionsFilter
│   │   ├── interceptors/          ← TransformInterceptor
│   │   ├── pipes/                 ← ZodValidationPipe
│   │   └── enums/                 ← StudioRole
│   ├── <domain>/                  ← Feature module (see layout below)
│   │   ├── entities/
│   │   ├── dto/
│   │   ├── <domain>.service.ts
│   │   ├── <domain>.controller.ts
│   │   └── <domain>.module.ts
│   └── notifications/             ← BullMQ queue + processor
├── mikro-orm.config.ts            ← CLI config for pnpm mikro-orm migration:*
└── .env                           ← Local env (not committed)
```

---

## Code rules (non-negotiable)

1. **PK**: always `crypto.randomUUID()` — never `uuid` package, never `@PrimaryGeneratedColumn`.
2. **Entities**: always include explicit `createdAt` and `updatedAt` with `new Date()` defaults. Pass them explicitly in `em.create()` calls.
3. **MikroORM driver**: `driver: PostgreSqlDriver` must appear at BOTH the `forRootAsync` root level AND inside the `useFactory` return object.
4. **Feature modules**: never `exports: [MikroOrmModule]` — causes `UnknownExportException`.
5. **Config**: all secrets and config via `ConfigService<AppConfig>` — never `process.env` directly.
6. **pnpm only**: `cd api && pnpm add <pkg>` — never from repo root.
7. **Multi-tenancy**: all domain entities must have a `studioId` FK. Never return data from another studio.
8. **Exceptions**: use NestJS built-ins (`NotFoundException`, `BadRequestException`, etc.) — never throw raw `Error`.

---

## Step-by-step: scaffolding a new resource

1. Create `src/<domain>/entities/<entity>.entity.ts` — MikroORM `@Entity()` with `crypto.randomUUID()` PK.
2. Create `src/<domain>/dto/create-<entity>.dto.ts` — class-validator decorators.
3. Create `src/<domain>/<domain>.service.ts` — inject `EntityManager`, implement CRUD.
4. Create `src/<domain>/<domain>.controller.ts` — `@UseGuards(JwtGuard, StudioContextGuard)`, `@CurrentUser()`.
5. Create `src/<domain>/<domain>.module.ts` — `MikroOrmModule.forFeature([Entity])`, no `exports: [MikroOrmModule]`.
6. Import the new module in `app.module.ts`.
7. Run `pnpm mikro-orm migration:create` to generate the schema delta.

See [REFERENCE.md](references/REFERENCE.md#resource-scaffold) for full templates.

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
