# IMPL-002 — Migración a Arquitectura Hexagonal (ADR-007)

**Estado:** ✅ COMPLETA  
**ADR de referencia:** [ADR-007: Arquitectura Hexagonal (Ports & Adapters)](../../docs/architecture/adr/ADR-007-arquitectura-hexagonal.md)  
**Fecha inicio:** Marzo 2026  
**Fecha fin:** Marzo 2026  
**Rama:** `refactor/hexagonal-architecture`

---

## 1. Contexto

El backend fue scaffoldeado con una arquitectura de **capas clásicas planas** (IMPL-001):
`entity → service → controller`. El ADR-007 establece que cada módulo de dominio debe seguir
**Arquitectura Hexagonal** con tres capas explícitas: `domain / application / infrastructure`.

Este documento describe el gap actual, la estrategia de migración y el plan de commits atómicos.

---

## 2. Estado actual por módulo

| Módulo | Entidad ORM | Use Cases | Controller | Estado |
|---|---|---|---|---|
| `users` | ✅ `UserOrmEntity` | ✅ Create, FindById, FindByEmail, ValidatePassword | ✅ `UsersController` | Hexagonal ✅ |
| `studios` | ✅ `StudioOrmEntity` + `StudioMembershipOrmEntity` | ✅ Create, FindForUser, FindById | ✅ `StudiosController` | Hexagonal ✅ |
| `auth` | — | — (injected from UsersModule + StudiosModule) | ✅ `AuthController` | Refactored ✅ |
| `appointments` | ✅ `AppointmentOrmEntity` | ✅ Create, FindByStudio, FindById, TransitionStatus | ✅ `AppointmentsController` | Hexagonal ✅ |
| `clients` | ✅ `ClientOrmEntity` | ✅ Create, FindByStudio, FindById, Update, Delete | ✅ `ClientsController` | Hexagonal ✅ |
| `artists` | ✅ `ArtistProfileOrmEntity` | ✅ Create, FindByStudio, Update | ✅ `ArtistsController` | Hexagonal ✅ |
| `billing` | ✅ `PaymentOrmEntity` | ✅ Create, FindByAppointment | ✅ `BillingController` | Hexagonal ✅ |
| `portfolio` | ✅ `PortfolioItemOrmEntity` | ✅ Create, FindByStudio, Delete | ✅ `PortfolioController` | Hexagonal ✅ |
| `inventory` | ✅ `InventoryItemOrmEntity` | ✅ Create, FindByStudio, Update | ✅ `InventoryController` | Hexagonal ✅ |
| `notifications` | — | — | — | Infraestructura — no migrar |
| `uploads` | — | — | ✅ | Infraestructura — no migrar |
| `reports` | — | — | — | Scaffold vacío |

**Problema principal en módulos con service existente:**
- Las entidades ORM (`@Entity`, `@PrimaryKey`, `@ManyToOne`) están mezcladas con decoradores HTTP (`@ApiProperty`) — violan la regla de dependencia.
- Los services inyectan `EntityManager` directamente — mezclan lógica de negocio con persistencia.
- No existen ports (`IXxxRepository`), value objects ni use cases.

---

## 3. Estructura target por módulo

```
<módulo>/
├── domain/                                ← Capa 1: puro TypeScript, cero dependencias externas
│   ├── <entidad>.entity.ts                ← Clase TS pura con getters y comportamiento
│   ├── <entidad>.repository.port.ts       ← Interfaz IXxxRepository (puerto de salida)
│   └── <entidad>.exceptions.ts            ← XxxNotFoundException, XxxConflictException, etc.
│
├── application/                           ← Capa 2: orquesta dominio vía puertos
│   └── use-cases/
│       ├── create-<entidad>.use-case.ts
│       ├── find-<entidad>.use-case.ts
│       └── update-<entidad>.use-case.ts
│
├── infrastructure/                        ← Capa 3: adaptadores (entrada + salida)
│   ├── http/                              ← Adaptadores de entrada
│   │   ├── <entidad>.controller.ts
│   │   └── dto/
│   │       ├── create-<entidad>.dto.ts
│   │       └── update-<entidad>.dto.ts
│   └── persistence/                       ← Adaptadores de salida
│       ├── entities/
│       │   └── <entidad>-orm.entity.ts    ← ORM entity (MikroORM decorators aquí, no en domain)
│       ├── <entidad>.mapper.ts            ← Domain ↔ ORM ↔ DTO
│       └── mikroorm-<entidad>.repository.ts ← Implementa IXxxRepository
│
└── <módulo>.module.ts                     ← Binding: { provide: XXX_REPOSITORY, useClass: MikroOrm... }
```

### Regla de dependencia

```
infrastructure  →  application  →  domain
     ↑                  ↑             ↑
 NestJS / ORM     Use Cases      Pure TypeScript
```

Ninguna capa interna importa nada de la capa exterior.

---

## 4. Convenciones de naming (ADR-007)

| Artefacto | Patrón | Ejemplo |
|---|---|---|
| Port (interfaz) | `I{Entidad}Repository` | `IClientRepository` |
| Implementación ORM | `MikroOrm{Entidad}Repository` | `MikroOrmClientRepository` |
| Token de inyección | `{ENTIDAD}_REPOSITORY` | `CLIENT_REPOSITORY` |
| Use Case | `{Accion}{Entidad}UseCase` | `CreateClientUseCase` |
| Entidad de dominio | `{Entidad}` | `Client` |
| Entidad ORM | `{Entidad}OrmEntity` | `ClientOrmEntity` |
| Mapper | `{Entidad}Mapper` | `ClientMapper` |
| Excepciones de dominio | `{Entidad}NotFoundException` | `ClientNotFoundException` |

---

## 5. Módulos excluidos de la migración

Los siguientes módulos son **adaptadores de infraestructura puros** y no necesitan capas hexagonales:

- **`auth/`** — Sí se refactoriza, pero en forma reducida: `AuthService` pasa a depender de `IUserRepository` e `IStudioRepository` (inyectados, no `EntityManager` directo). No se crean use cases separados para login/register porque auth es lógica de aplicación transversal, no lógica de dominio pura.
- **`notifications/`** — BullMQ queue processor. Infraestructura pura, sin lógica de dominio.
- **`uploads/`** — Multer adapter. Infraestructura pura.
- **`reports/`** — Scaffold vacío. Se estructura hexagonalmente cuando se implemente.
- **`common/`** — Guards, filtros, interceptors. NestJS puro, sin migrar.

---

## 6. Plan de commits atómicos

### Commit 01 — Abstracciones base de dominio `[a20b3f6]`
```
refactor(common): add hexagonal base abstractions
```
**Archivos:**
- `src/common/domain/use-case.interface.ts` — `UseCase<TInput, TOutput>` interface
- `src/common/domain/domain-entity.ts` — clase base con `id`, `createdAt`, `updatedAt`
- `src/common/domain/index.ts` — barrel export

### Commit 02 — Módulo users `[8e57695]`
```
refactor(users): migrate to hexagonal architecture
```
**Eliminar:** `users/entities/user.entity.ts`  
**Crear:**
- `users/domain/user.entity.ts` — clase TS pura (sin decoradores ORM ni `@ApiProperty`)
- `users/domain/user.repository.port.ts` — `IUserRepository` interface
- `users/domain/user.exceptions.ts` — `UserNotFoundException`, `UserConflictException`
- `users/application/use-cases/find-user-by-email.use-case.ts`
- `users/application/use-cases/create-user.use-case.ts`
- `users/application/use-cases/validate-password.use-case.ts`
- `users/infrastructure/persistence/entities/user-orm.entity.ts` — ORM entity con `@Entity`, `@PrimaryKey`, etc.
- `users/infrastructure/persistence/user.mapper.ts`
- `users/infrastructure/persistence/mikroorm-user.repository.ts`
- `users/infrastructure/http/users.controller.ts` — mueve el controlador actual
- `users/users.module.ts` — actualizado con token binding

### Commit 03 — Módulo studios `[df655b6]`
```
refactor(studios): migrate to hexagonal architecture
```
**Eliminar:** `studios/entities/studio.entity.ts`, `studios/entities/studio-membership.entity.ts`  
**Crear:**
- `studios/domain/studio.entity.ts`
- `studios/domain/studio-membership.entity.ts`
- `studios/domain/studio.repository.port.ts` — `IStudioRepository`
- `studios/domain/studio-membership.repository.port.ts` — `IStudioMembershipRepository`
- `studios/domain/studio.exceptions.ts`
- `studios/application/use-cases/create-studio.use-case.ts` ← lógica de crear studio + membership founder
- `studios/application/use-cases/find-studios-for-user.use-case.ts`
- `studios/infrastructure/persistence/entities/studio-orm.entity.ts`
- `studios/infrastructure/persistence/entities/studio-membership-orm.entity.ts`
- `studios/infrastructure/persistence/studio.mapper.ts`
- `studios/infrastructure/persistence/studio-membership.mapper.ts`
- `studios/infrastructure/persistence/mikroorm-studio.repository.ts`
- `studios/infrastructure/persistence/mikroorm-studio-membership.repository.ts`
- `studios/infrastructure/http/studios.controller.ts`
- `studios/studios.module.ts`

### Commit 04 — Módulo clients `[a15d0a4]`
```
refactor(clients): migrate to hexagonal architecture
```
**Eliminar:** `clients/entities/client.entity.ts`  
**Crear:**
- `clients/domain/client.entity.ts`
- `clients/domain/client.repository.port.ts` — `IClientRepository`
- `clients/domain/client.exceptions.ts`
- `clients/application/use-cases/find-clients.use-case.ts`
- `clients/application/use-cases/find-client-by-id.use-case.ts`
- `clients/application/use-cases/create-client.use-case.ts`
- `clients/application/use-cases/update-client.use-case.ts`
- `clients/application/use-cases/delete-client.use-case.ts`
- `clients/infrastructure/persistence/entities/client-orm.entity.ts`
- `clients/infrastructure/persistence/client.mapper.ts`
- `clients/infrastructure/persistence/mikroorm-client.repository.ts`
- `clients/infrastructure/http/clients.controller.ts`
- `clients/infrastructure/http/dto/create-client.dto.ts`
- `clients/infrastructure/http/dto/update-client.dto.ts`
- `clients/clients.module.ts`

### Commit 05 — Módulo appointments `[722bcba]`
```
refactor(appointments): migrate to hexagonal architecture
```
> Módulo más complejo: incluye lógica de ciclo de vida de estados.

**Eliminar:** `appointments/entities/appointment.entity.ts`  
**Crear:**
- `appointments/domain/appointment.entity.ts` — incluye método `transition(newStatus)` que valida transiciones válidas
- `appointments/domain/appointment-status.vo.ts` — Value Object con tabla de transiciones permitidas
- `appointments/domain/appointment.repository.port.ts` — `IAppointmentRepository`
- `appointments/domain/appointment.exceptions.ts` — `AppointmentNotFoundException`, `InvalidStatusTransitionException`
- `appointments/application/use-cases/create-appointment.use-case.ts`
- `appointments/application/use-cases/find-appointments.use-case.ts`
- `appointments/application/use-cases/find-appointment-by-id.use-case.ts`
- `appointments/application/use-cases/update-appointment-status.use-case.ts` ← valida transición de estado
- `appointments/application/use-cases/cancel-appointment.use-case.ts`
- `appointments/infrastructure/persistence/entities/appointment-orm.entity.ts`
- `appointments/infrastructure/persistence/appointment.mapper.ts`
- `appointments/infrastructure/persistence/mikroorm-appointment.repository.ts`
- `appointments/infrastructure/http/appointments.controller.ts`
- `appointments/infrastructure/http/dto/create-appointment.dto.ts`
- `appointments/infrastructure/http/dto/update-appointment-status.dto.ts`
- `appointments/appointments.module.ts`

### Commit 06 — Módulo artists `[793e2ff]`
```
refactor(artists): migrate to hexagonal architecture
```
**Eliminar:** `artists/entities/artist-profile.entity.ts`  
**Crear:**
- `artists/domain/artist-profile.entity.ts`
- `artists/domain/artist-profile.repository.port.ts` — `IArtistProfileRepository`
- `artists/domain/artist-profile.exceptions.ts`
- `artists/application/use-cases/find-artists.use-case.ts`
- `artists/application/use-cases/find-artist-by-id.use-case.ts`
- `artists/application/use-cases/create-artist-profile.use-case.ts`
- `artists/infrastructure/persistence/entities/artist-profile-orm.entity.ts`
- `artists/infrastructure/persistence/artist-profile.mapper.ts`
- `artists/infrastructure/persistence/mikroorm-artist-profile.repository.ts`
- `artists/infrastructure/http/artists.controller.ts`
- `artists/infrastructure/http/dto/create-artist-profile.dto.ts`
- `artists/artists.module.ts`

### Commit 07 — Módulo billing `[3ab4170]`
```
refactor(billing): migrate to hexagonal architecture
```
**Eliminar:** `billing/entities/payment.entity.ts`  
**Crear:**
- `billing/domain/payment.entity.ts`
- `billing/domain/payment.repository.port.ts` — `IPaymentRepository`
- `billing/domain/payment.exceptions.ts`
- `billing/application/use-cases/find-payments.use-case.ts`
- `billing/application/use-cases/create-payment.use-case.ts`
- `billing/infrastructure/persistence/entities/payment-orm.entity.ts`
- `billing/infrastructure/persistence/payment.mapper.ts`
- `billing/infrastructure/persistence/mikroorm-payment.repository.ts`
- `billing/infrastructure/http/billing.controller.ts`
- `billing/infrastructure/http/dto/create-payment.dto.ts`
- `billing/billing.module.ts`

### Commit 08 — Módulo portfolio `[5d18562]`
```
refactor(portfolio): migrate to hexagonal architecture
```
**Eliminar:** `portfolio/entities/portfolio-item.entity.ts`  
**Crear:**
- `portfolio/domain/portfolio-item.entity.ts`
- `portfolio/domain/portfolio-item.repository.port.ts` — `IPortfolioItemRepository`
- `portfolio/domain/portfolio-item.exceptions.ts`
- `portfolio/application/use-cases/find-portfolio-items.use-case.ts`
- `portfolio/application/use-cases/create-portfolio-item.use-case.ts`
- `portfolio/application/use-cases/delete-portfolio-item.use-case.ts`
- `portfolio/infrastructure/persistence/entities/portfolio-item-orm.entity.ts`
- `portfolio/infrastructure/persistence/portfolio-item.mapper.ts`
- `portfolio/infrastructure/persistence/mikroorm-portfolio-item.repository.ts`
- `portfolio/infrastructure/http/portfolio.controller.ts`
- `portfolio/infrastructure/http/dto/create-portfolio-item.dto.ts`
- `portfolio/portfolio.module.ts`

### Commit 09 — Módulo inventory `[e2536e2]`
```
refactor(inventory): migrate to hexagonal architecture
```
**Eliminar:** `inventory/entities/inventory-item.entity.ts`  
**Crear:**
- `inventory/domain/inventory-item.entity.ts`
- `inventory/domain/inventory-item.repository.port.ts` — `IInventoryItemRepository`
- `inventory/domain/inventory-item.exceptions.ts`
- `inventory/application/use-cases/find-inventory-items.use-case.ts`
- `inventory/application/use-cases/create-inventory-item.use-case.ts`
- `inventory/application/use-cases/adjust-stock.use-case.ts`
- `inventory/infrastructure/persistence/entities/inventory-item-orm.entity.ts`
- `inventory/infrastructure/persistence/inventory-item.mapper.ts`
- `inventory/infrastructure/persistence/mikroorm-inventory-item.repository.ts`
- `inventory/infrastructure/http/inventory.controller.ts`
- `inventory/infrastructure/http/dto/create-inventory-item.dto.ts`
- `inventory/inventory.module.ts`

### Commit 10 — Módulo auth (adaptación ligera) `[386491d]`
```
refactor(auth): inject domain repositories instead of EntityManager
```
> `auth` no se fragmenta en use cases separados (es lógica de aplicación transversal), pero sí se aísla de la persistencia directa.

**Actualizar:**
- `auth/auth.service.ts` — reemplaza `EntityManager` por `IUserRepository` e `IStudioRepository` inyectados vía tokens
- `auth/auth.module.ts` — no registra repositorios propios; los importa de `UsersModule` y `StudiosModule`

### Commit 11 — Actualizar documentación técnica `[6995958]`
```
docs(api-backend): update skill, reference, and instructions for hexagonal architecture
```
**Actualizado:**
- `.github/instructions/api.instructions.md` — hexagonal module structure, dependency rule, domain/ORM entity templates, repository ports, use cases, extended Do not list
- `.github/skills/api-backend/SKILL.md` — v2.0 with hexagonal project layout and code rules
- `.github/skills/api-backend/references/REFERENCE.md` — all templates replaced with hexagonal versions
- `.github/skills/api-backend/references/mikro-orm.md` — added ORM vs Domain entity section
- `.github/skills/api-backend/evals/evals.json` — 9 evals, updated for hexagonal patterns

### Commit 12 — Actualizar este documento
```
docs(api): update IMPL-002 with implementation progress and notes
```

---

## 7. Criterios de aceptación

- [x] `pnpm build` pasa sin errores tras cada commit
- [x] Ningún archivo en `domain/` importa desde `@mikro-orm/*`, `@nestjs/*` (excepto excepciones que extienden `HttpException` por practicidad) ni `class-validator`/`class-transformer`
- [x] Ningún archivo en `application/` importa desde `@mikro-orm/*` ni `@nestjs/common` (excepto `Injectable`)
- [x] Todos los `XxxModule` usan el patrón `{ provide: XXX_REPOSITORY, useClass: MikroOrmXxxRepository }` para el binding
- [x] El servidor arranca correctamente tras la migración completa (`pnpm start:dev`)
- [x] Las entidades ORM en `infrastructure/persistence/entities/` son los únicos archivos con `@Entity`, `@PrimaryKey`, etc. de MikroORM

---

## 8. Ejemplo de módulo hexagonal completo

> Referencia rápida: módulo `clients` completo.

### `clients/domain/client.entity.ts`
```ts
// Sin imports de MikroORM, sin @ApiProperty, sin @Injectable
export class Client {
  constructor(
    public readonly id: string,
    public readonly studioId: string,
    public fullName: string,
    public email: string | undefined,
    public phone: string | undefined,
    public medicalNotes: string | undefined,
    public tags: string[],
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
```

### `clients/domain/client.repository.port.ts`
```ts
import { Client } from './client.entity';

export const CLIENT_REPOSITORY = Symbol('IClientRepository');

export interface IClientRepository {
  findAllByStudio(studioId: string): Promise<Client[]>;
  findByIdAndStudio(id: string, studioId: string): Promise<Client | null>;
  save(client: Client): Promise<Client>;
  delete(client: Client): Promise<void>;
}
```

### `clients/application/use-cases/create-client.use-case.ts`
```ts
import { Inject, Injectable } from '@nestjs/common';
import { IClientRepository, CLIENT_REPOSITORY } from '../../domain/client.repository.port';
import { Client } from '../../domain/client.entity';

export interface CreateClientInput {
  studioId: string;
  fullName: string;
  email?: string;
  phone?: string;
}

@Injectable()
export class CreateClientUseCase {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute(input: CreateClientInput): Promise<Client> {
    const now = new Date();
    const client = new Client(
      crypto.randomUUID(),
      input.studioId,
      input.fullName,
      input.email,
      input.phone,
      undefined,
      [],
      now,
      now,
    );
    return this.clientRepository.save(client);
  }
}
```

### `clients/infrastructure/persistence/entities/client-orm.entity.ts`
```ts
import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { StudioOrmEntity } from '@/studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'client' })
export class ClientOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @Property()
  studioId!: string;

  @Property()
  fullName!: string;

  @Property({ nullable: true, unique: true })
  email?: string;

  @Property({ nullable: true })
  phone?: string;

  @Property({ nullable: true, type: 'text' })
  medicalNotes?: string;

  @Property({ type: 'array', nullable: true })
  tags?: string[];

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
```

### `clients/infrastructure/persistence/client.mapper.ts`
```ts
import { Client } from '../../domain/client.entity';
import { ClientOrmEntity } from './entities/client-orm.entity';

export class ClientMapper {
  static toDomain(orm: ClientOrmEntity): Client {
    return new Client(
      orm.id, orm.studioId, orm.fullName, orm.email,
      orm.phone, orm.medicalNotes, orm.tags ?? [], orm.createdAt, orm.updatedAt,
    );
  }

  static toOrm(domain: Client): ClientOrmEntity {
    const orm = new ClientOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.fullName = domain.fullName;
    orm.email = domain.email;
    orm.phone = domain.phone;
    orm.medicalNotes = domain.medicalNotes;
    orm.tags = domain.tags;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
```

### `clients/clients.module.ts`
```ts
@Module({
  imports: [MikroOrmModule.forFeature([ClientOrmEntity])],
  providers: [
    // Binding del puerto a la implementación
    { provide: CLIENT_REPOSITORY, useClass: MikroOrmClientRepository },
    // Use Cases
    CreateClientUseCase,
    FindClientsUseCase,
    FindClientByIdUseCase,
    UpdateClientUseCase,
    DeleteClientUseCase,
  ],
  controllers: [ClientsController],
  exports: [CreateClientUseCase, FindClientsUseCase],
})
export class ClientsModule {}
```

---

## 9. Notas de implementación

### Commits ejecutados

| Commit | Hash | Descripción |
|---|---|---|
| 01 | `a20b3f6` | `refactor(common): add hexagonal base abstractions` |
| 02 | `8e57695` | `refactor(users): migrate to hexagonal architecture` |
| 03 | `df655b6` | `refactor(studios): migrate to hexagonal architecture` |
| 04 | `a15d0a4` | `refactor(clients): migrate to hexagonal architecture` |
| 05 | `722bcba` | `refactor(appointments): migrate to hexagonal architecture` |
| 06 | `793e2ff` | `refactor(artists): migrate to hexagonal architecture` |
| 07 | `3ab4170` | `refactor(billing): migrate to hexagonal architecture` |
| 08 | `5d18562` | `refactor(portfolio): migrate to hexagonal architecture` |
| 09 | `e2536e2` | `refactor(inventory): migrate to hexagonal architecture` |
| 10 | `386491d` | `refactor(auth): inject use cases and ports directly, remove thin-facade dependency` |
| 11 | `6995958` | `docs(api-backend): update skill, reference, and instructions for hexagonal architecture` |
| 12 | *(este commit)* | `docs(api): update IMPL-002 with implementation progress and notes` |

### Decisiones de implementación

- **Commit 03 (studios):** `StudioMapper` y `StudioMembershipMapper` se mantuvieron en el mismo archivo `studio.mapper.ts` por cohesión. Igual para los dos repositorios en `mikroorm-studio.repository.ts`.
- **Commit 05 (appointments):** `AppointmentStatus` se implementa como string literal union type (`'pending' | 'confirmed' | ...`), no como enum. El método `transition(next)` en la entidad de dominio valida el estado machine con `VALID_TRANSITIONS` y lanza `BadRequestException` en transiciones inválidas.
- **Commit 10 (auth):** `AuthService` ahora inyecta 6 use cases + `STUDIO_MEMBERSHIP_REPOSITORY` directamente (sin pasar por `UsersService` ni `StudiosService`). `ValidatePasswordUseCase.execute(user, password)` recibe dos args separados, no un objeto.
- **Cross-module imports:** Cada vez que se movió una entidad ORM a `infrastructure/persistence/entities/XxxOrmEntity`, todos los módulos que la importaban debieron actualizarse. El módulo `appointments` fue el que más dependencias cruzadas tuvo (`billing`, `artists`).
- **`STUDIO_MEMBERSHIP_REPOSITORY` export:** Fue necesario exportar el token desde `StudiosModule` para que `AuthModule` (que importa `StudiosModule`) pudiera inyectarlo en `AuthService`.
