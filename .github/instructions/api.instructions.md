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
- `api/src/app.module.ts` — Root module, wires all modules, applies `MikroOrmMiddleware`
- `api/src/database/database.module.ts` — MikroORM `forRootAsync` with `driver` at root level
- `api/src/config/configuration.ts` — Typed env config factory + `AppConfig` type
- `api/mikro-orm.config.ts` — CLI config for `pnpm mikro-orm migration:*`

## Module structure (canonical)

```
api/src/<domain>/
├── entities/
│   └── <entity>.entity.ts     ← MikroORM @Entity() class
├── dto/
│   ├── create-<entity>.dto.ts ← class-validator decorators
│   └── update-<entity>.dto.ts
├── <domain>.service.ts
├── <domain>.controller.ts
└── <domain>.module.ts
```

## Entities

- PK: always `crypto.randomUUID()` (never `uuid` package, never `@PrimaryGeneratedColumn`)
- Always include `createdAt: Date = new Date()` and `updatedAt: Date = new Date()` with defaults
- Multi-tenant entities must include a `studioId: string` FK referencing `Studio`
- Pass explicit `createdAt` and `updatedAt` in all `em.create()` calls (required by strict TS)

```ts
@Entity()
export class MyEntity {
  @PrimaryKey()
  id: string = crypto.randomUUID();

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
```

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
- `forFeature([Entity])` registers entities per module — do not export `MikroOrmModule` from feature modules
- Use `RequestContext` (via `MikroOrmMiddleware`) — never create a new `EntityManager` manually
- Migrations path: `src/database/migrations/`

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
- Do not export `MikroOrmModule` from feature modules — it causes `UnknownExportException`
- Do not put `driver` only inside `useFactory` — it must also be at the root level of `forRootAsync`
- Do not inject `Queue` directly in domain services — use `NotificationsService`
- Do not hardcode secrets — all config comes from `ConfigService<AppConfig>`
- Do not install packages at the monorepo root — always `cd api && pnpm add <pkg>`
- Do not use `npm` or `yarn` — always `pnpm`
