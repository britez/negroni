# 🏗️ Arquitectura de Negroni

> Documento de referencia para el equipo de desarrollo.  
> Última actualización: Marzo 2026

---

## Índice

1. [Visión General](#1-visión-general)
2. [Diagrama de Capas](#2-diagrama-de-capas)
3. [Stack Tecnológico](#3-stack-tecnológico)
4. [Backend — Arquitectura Hexagonal](#4-backend--arquitectura-hexagonal)
5. [ORM — MikroORM](#5-orm--mikroorm)
6. [Modelo de Datos](#6-modelo-de-datos)
7. [Multi-Tenancy](#7-multi-tenancy)
8. [Autenticación y Autorización](#8-autenticación-y-autorización)
9. [Estructura del Módulo API](#9-estructura-del-módulo-api)
10. [Comunicación Frontend ↔ Backend](#10-comunicación-frontend--backend)
11. [Infraestructura y Entorno](#11-infraestructura-y-entorno)
12. [Decisiones de Arquitectura (ADR)](#12-decisiones-de-arquitectura-adr)

---

## 1. Visión General

Negroni es un SaaS ERP **multi-tenant** para estudios de tatuaje. La plataforma se estructura como un **monorepo** con dos proyectos independientes que se comunican a través de una API REST:

```
negroni/
├── site/    → Frontend SaaS (Vite + React 19 + TypeScript)
└── api/     → Backend REST (NestJS + MikroORM + PostgreSQL)
```

Cada **Studio** es un tenant aislado. Los usuarios tienen roles (`founder` | `artist`) y operan siempre dentro del contexto de un estudio concreto.

---

## 2. Diagrama de Capas

### Vista de sistema completo

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Browser)                         │
│              Vite + React 19 + TailwindCSS 4                     │
│         React Query (server state) · Zustand (UI state)          │
└─────────────────────────┬────────────────────────────────────────┘
                          │  HTTPS · REST / JSON
                          │  Authorization: Bearer <JWT>
┌─────────────────────────▼────────────────────────────────────────┐
│                    API (NestJS — Arquitectura Hexagonal)          │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  INFRASTRUCTURE — Adaptadores de Entrada (Inbound)          │ │
│  │  Controllers · Guards · Interceptors · Pipes · DTOs         │ │
│  └────────────────────────────┬────────────────────────────────┘ │
│                               │ invoca                           │
│  ┌────────────────────────────▼────────────────────────────────┐ │
│  │  APPLICATION — Casos de Uso                                 │ │
│  │  CreateAppointmentUseCase · CancelAppointmentUseCase · ...  │ │
│  │  Orquesta dominio · define contratos de repositorio (ports) │ │
│  └────────────────────────────┬────────────────────────────────┘ │
│                               │ usa interfaces (ports)           │
│  ┌────────────────────────────▼────────────────────────────────┐ │
│  │  DOMAIN — Núcleo de negocio (sin dependencias externas)     │ │
│  │  Entidades de dominio · Value Objects · Repository Ports    │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                               ▲                                  │
│  ┌────────────────────────────┴────────────────────────────────┐ │
│  │  INFRASTRUCTURE — Adaptadores de Salida (Outbound)          │ │
│  │  MikroORM Repositories · Email · Storage · BullMQ           │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────┬────────────────────────────────────────┘
                          │
           ┌──────────────┼──────────────┐
           │              │              │
┌──────────▼──────┐ ┌─────▼──────┐ ┌────▼─────────┐
│  PostgreSQL 16  │ │   Redis 7  │ │  S3 / R2     │
│  (datos core)   │ │  (caché +  │ │  (imágenes y │
│  MikroORM       │ │  queues)   │ │  archivos)   │
└─────────────────┘ └────────────┘ └──────────────┘
```

### Vista hexagonal (puertos y adaptadores)

```
                    ┌─────────────────────────────┐
     HTTP REST ────►│  Controller (adapter-in)    │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │       USE CASE              │
                    │  (application layer)        │
                    └──────────────┬──────────────┘
                                   │ IXxxRepository (port)
                    ┌──────────────▼──────────────┐
                    │     DOMAIN ENTITY           │
                    │  (pure TypeScript class)    │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
     PostgreSQL ◄───│  MikroOrmXxxRepository      │
                    │  (adapter-out)              │
                    └─────────────────────────────┘
```

---

## 3. Stack Tecnológico

### Frontend (`site/`)

| Tecnología | Versión | Rol |
|---|---|---|
| Vite | ^7 | Build tool / Dev server |
| React | ^19 | UI library |
| TypeScript | ~5.9 | Lenguaje |
| TailwindCSS | ^4 | Estilos (sin config file) |
| React Query | ^5 | Server state / caché de API |
| Zustand | ^5 | Estado cliente / UI |
| React Hook Form + Zod | latest | Forms y validación |
| React Router | v6 | Ruteo |
| Axios | latest | HTTP client |

### Backend (`api/`)

| Tecnología | Versión | Rol |
|---|---|---|
| NestJS | ^11 | Framework backend |
| TypeScript | ~5.9 | Lenguaje |
| MikroORM | ^6 | ORM principal |
| PostgreSQL | 16 | Base de datos principal |
| Redis | 7 | Caché + job queues |
| Passport.js + JWT | latest | Autenticación |
| BullMQ | latest | Cola de trabajos asíncronos |
| Nodemailer | latest | Envío de emails |
| Multer | latest | Upload de archivos |
| Swagger / OpenAPI | latest | Documentación de API |
| class-validator + class-transformer | latest | Validación de DTOs |

---

## 4. Backend — Arquitectura Hexagonal

### Estilo arquitectónico: Clean Architecture / Hexagonal (Ports & Adapters)

El backend de Negroni adopta **Arquitectura Hexagonal** (también conocida como *Ports & Adapters* o *Clean Architecture*). El principio fundamental es la **Regla de Dependencia**: las capas internas no conocen a las externas. El dominio no importa NestJS, MikroORM ni ningún framework.

```
  [Externo: HTTP, DB, Email]  →  Adaptadores  →  Puertos  →  Núcleo de negocio
                                                              (no depende de nada externo)
```

### Las tres capas del backend

#### Capa 1 — Domain (Núcleo)

Contiene la lógica de negocio pura. No importa NestJS, MikroORM, ni ningún framework. Es la capa más estable y la más fácil de testear unitariamente.

| Artefacto | Descripción | Ejemplo |
|---|---|---|
| **Domain Entity** | Clase TypeScript con identidad y comportamiento de negocio | `Appointment`, `Studio`, `Client` |
| **Value Object** | Objeto inmutable sin identidad propia | `AppointmentStatus`, `Money`, `Email` |
| **Repository Port** | Interfaz que define *qué* operaciones necesita el dominio en persistencia | `IAppointmentRepository` |
| **Domain Exception** | Error semántico de negocio | `AppointmentConflictException` |

```typescript
// api/src/appointments/domain/appointment.entity.ts
// Entidad de DOMINIO — sin decoradores ORM, sin imports de NestJS
export class Appointment {
  constructor(
    public readonly id: string,
    public readonly studioId: string,
    public readonly artistId: string,
    public readonly clientId: string,
    public scheduledAt: Date,
    public status: AppointmentStatus,
  ) {}

  confirm(): void {
    if (this.status !== AppointmentStatus.PENDING) {
      throw new AppointmentConflictException('Solo se puede confirmar un turno pendiente');
    }
    this.status = AppointmentStatus.CONFIRMED;
  }

  cancel(): void {
    if (this.status === AppointmentStatus.COMPLETED) {
      throw new AppointmentConflictException('No se puede cancelar un turno completado');
    }
    this.status = AppointmentStatus.CANCELLED;
  }
}
```

```typescript
// api/src/appointments/domain/appointment.repository.port.ts
// Puerto (interfaz) — define el contrato de persistencia
export interface IAppointmentRepository {
  findById(id: string): Promise<Appointment | null>;
  findByStudio(studioId: string, filters?: AppointmentFilters): Promise<Appointment[]>;
  save(appointment: Appointment): Promise<void>;
  delete(id: string): Promise<void>;
}

export const APPOINTMENT_REPOSITORY = Symbol('IAppointmentRepository');
```

---

#### Capa 2 — Application (Casos de Uso)

Orquesta el flujo de negocio. Cada caso de uso es una clase con un único método público `execute()`. **Un caso de uso = una operación de negocio**. No conoce HTTP ni SQL; habla con el dominio a través de los repository ports.

```typescript
// api/src/appointments/application/use-cases/create-appointment.use-case.ts
@Injectable()
export class CreateAppointmentUseCase {
  constructor(
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointmentRepo: IAppointmentRepository,
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepo: IClientRepository,
  ) {}

  async execute(command: CreateAppointmentCommand): Promise<AppointmentDto> {
    // 1. Validar que el cliente pertenece al studio
    const client = await this.clientRepo.findById(command.clientId);
    if (!client || client.studioId !== command.studioId) {
      throw new ClientNotFoundException(command.clientId);
    }

    // 2. Construir entidad de dominio
    const appointment = new Appointment(
      uuid(),
      command.studioId,
      command.artistId,
      command.clientId,
      command.scheduledAt,
      AppointmentStatus.PENDING,
    );

    // 3. Persistir a través del puerto
    await this.appointmentRepo.save(appointment);

    return AppointmentDto.fromDomain(appointment);
  }
}
```

Los casos de uso que existen por módulo siguen la convención:
- `Create<Entidad>UseCase`
- `Update<Entidad>UseCase`
- `Cancel<Entidad>UseCase` / `Delete<Entidad>UseCase`
- `Get<Entidad>UseCase` / `List<Entidades>UseCase`

---

#### Capa 3 — Infrastructure (Adaptadores)

Conecta el núcleo con el mundo exterior. Se divide en adaptadores de **entrada** (inbound) y de **salida** (outbound).

**Adaptadores de entrada (inbound):**

| Artefacto | Rol | Framework |
|---|---|---|
| `Controller` | Recibe HTTP, transforma DTO → Command, llama al Use Case | NestJS |
| `Guard` | Valida JWT, rol, pertenencia al tenant | NestJS + Passport |
| `Pipe` | Valida y transforma el body del request | NestJS + class-validator |
| `DTO` | Contrato de la API HTTP (input/output) | class-validator |

```typescript
// api/src/appointments/infrastructure/http/appointments.controller.ts
@Controller('appointments')
@UseGuards(JwtGuard, StudioContextGuard)
export class AppointmentsController {
  constructor(
    private readonly createAppointment: CreateAppointmentUseCase,
    private readonly cancelAppointment: CancelAppointmentUseCase,
  ) {}

  @Post()
  create(@Body() dto: CreateAppointmentDto, @CurrentUser() user: JwtPayload) {
    return this.createAppointment.execute({
      ...dto,
      studioId: user.studioId,
    });
  }

  @Patch(':id/cancel')
  cancel(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.cancelAppointment.execute({ id, studioId: user.studioId });
  }
}
```

**Adaptadores de salida (outbound):**

| Artefacto | Rol | Tecnología |
|---|---|---|
| `MikroOrmXxxRepository` | Implementa `IXxxRepository` usando MikroORM | MikroORM + PostgreSQL |
| `ORM Entity` | Mapeo tabla ↔ objeto (decoradores MikroORM) — separada de la domain entity | MikroORM |
| `EmailAdapter` | Implementa `INotificationPort` — envía emails | Nodemailer / Resend |
| `StorageAdapter` | Sube archivos a S3/R2 | AWS SDK / R2 |
| `JobQueueAdapter` | Encola jobs asíncronos | BullMQ + Redis |

```typescript
// api/src/appointments/infrastructure/persistence/mikroorm-appointment.repository.ts
@Injectable()
export class MikroOrmAppointmentRepository implements IAppointmentRepository {
  constructor(
    private readonly em: EntityManager,
  ) {}

  async findById(id: string): Promise<Appointment | null> {
    const orm = await this.em.findOne(AppointmentOrmEntity, { id });
    return orm ? AppointmentMapper.toDomain(orm) : null;
  }

  async save(appointment: Appointment): Promise<void> {
    const orm = AppointmentMapper.toOrm(appointment);
    await this.em.persistAndFlush(orm);
  }
}
```

> ⚠️ **Las ORM Entities son distintas de las Domain Entities.** Las ORM entities contienen decoradores de MikroORM y viven en `infrastructure/persistence/entities/`. Las domain entities son clases TypeScript puras y viven en `domain/`.

---

### Mappers

Los **Mappers** son clases utilitarias que convierten entre ORM Entity ↔ Domain Entity ↔ DTO. No contienen lógica de negocio.

```typescript
// api/src/appointments/infrastructure/persistence/appointment.mapper.ts
export class AppointmentMapper {
  static toDomain(orm: AppointmentOrmEntity): Appointment {
    return new Appointment(orm.id, orm.studioId, orm.artistId, ...);
  }

  static toOrm(domain: Appointment): AppointmentOrmEntity {
    const orm = new AppointmentOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    // ...
    return orm;
  }
}
```

---

### ¿Por qué NestJS encaja con Hexagonal?

NestJS **no impone** arquitectura hexagonal, pero la facilita:

- Su **sistema de Dependency Injection** permite inyectar una interfaz (`IAppointmentRepository`) y resolver en tiempo de ejecución la implementación concreta (`MikroOrmAppointmentRepository`), que es exactamente lo que requieren los ports.
- Los **módulos** son el contenedor natural para encapsular un contexto acotado (bounded context).
- Los **Guards/Interceptors** son los adaptadores cross-cutting ideales sin contaminar los casos de uso.
- Los **tests unitarios** de Use Cases son simples mocks de los repository ports, sin levantar base de datos.

### Convenciones del backend

- **Endpoints**: `/api/v1/<recurso>` (plural, kebab-case)
- **Comandos**: objetos planos `CreateXxxCommand`, `UpdateXxxCommand` pasados al use case
- **DTOs**: sufijos `CreateXxxDto`, `UpdateXxxDto`, `XxxResponseDto` (infraestructura HTTP)
- **Ports**: prefijo `I` + sufijo `Repository` o `Port` → `IAppointmentRepository`, `INotificationPort`
- **Implementaciones**: prefijo del adaptador → `MikroOrm`, `Email`, `S3` → `MikroOrmAppointmentRepository`
- **Tests unitarios**: `xxx.use-case.spec.ts` con mocks de repositorios
- **Tests de integración**: `xxx.e2e-spec.ts` con base de datos real (test container)

---

## 5. ORM — MikroORM

### Decisión: MikroORM v6 sobre TypeORM, Prisma y Drizzle

Negroni **eligió MikroORM v6** como ORM principal. A continuación el análisis comparativo:

| Criterio | TypeORM | Prisma | Drizzle | **MikroORM** |
|---|---|---|---|---|
| TypeScript nativo | ✅ | ✅ | ✅ | ✅ |
| Integración NestJS oficial | ✅ | ✅ | ⚠️ manual | ✅ `@mikro-orm/nestjs` |
| Unit of Work pattern | ❌ | ❌ | ❌ | ✅ |
| Migrations automáticas | ✅ | ✅ | ✅ | ✅ |
| Decoradores de entidades | ✅ | ❌ (schema externo) | ❌ (schema TS) | ✅ |
| Soporte PostgreSQL | ✅ | ✅ | ✅ | ✅ |
| Madurez / actividad | ⚠️ mantenimiento lento | ✅ | ✅ creciendo | ✅ activo |
| Multi-tenancy con RLS | manual | manual | manual | manual |
| Curva de aprendizaje | baja | baja | media | media |

**Razones clave para elegir MikroORM:**

1. **Unit of Work**: agrupa todas las operaciones de escritura de una request en una sola transacción implícita. Crítico para mantener consistencia en operaciones multi-entidad (ej: crear appointment + payment).
2. **Identity Map**: evita queries duplicadas dentro del mismo contexto de request. Mejora el rendimiento sin caché adicional.
3. **`@mikro-orm/nestjs`**: integración oficial con soporte para `RequestContext` automático, compatible con el sistema de DI de NestJS.
4. **Entidades como clases TypeScript** con decoradores: patrón familiar para el equipo que viene de TypeORM.
5. **Migrations robustas**: generación automática de diffs entre entidades y esquema de BD.

### Configuración base con NestJS

```typescript
// api/src/database/database.module.ts
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';

@Module({
  imports: [
    MikroOrmModule.forRoot({
      driver: PostgreSqlDriver,
      host: process.env.DB_HOST,
      port: +process.env.DB_PORT,
      dbName: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      entities: ['dist/**/*.entity.js'],
      entitiesTs: ['src/**/*.entity.ts'],
      migrations: {
        path: 'dist/database/migrations',
        pathTs: 'src/database/migrations',
      },
      // RequestContext se maneja automáticamente por el middleware de @mikro-orm/nestjs
    }),
  ],
})
export class DatabaseModule {}
```

### Ejemplo de entidad

```typescript
// api/src/studios/entities/studio.entity.ts
import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { v4 } from 'uuid';

@Entity()
export class Studio {
  @PrimaryKey({ type: 'uuid' })
  id = v4();

  @Property()
  name!: string;

  @Property({ unique: true })
  slug!: string;

  @ManyToOne(() => User)
  founder!: User;

  @Property({ default: 'free' })
  plan: 'free' | 'pro' | 'studio' | 'enterprise' = 'free';

  @Property()
  createdAt = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt = new Date();
}
```

---

## 6. Modelo de Datos

### Diagrama de entidades principales

```
┌──────────┐       ┌────────────────────┐       ┌────────────┐
│   User   │──────►│  StudioMembership  │◄──────│   Studio   │
│          │       │                    │       │            │
│ id       │       │ id                 │       │ id         │
│ email    │       │ studio_id (FK)     │       │ name       │
│ password │       │ user_id (FK)       │       │ slug       │
│ fullName │       │ role               │       │ founder_id │
│ role     │       │ status             │       │ plan       │
└──────────┘       │ commission_pct     │       └────────────┘
     │             │ invited_by (FK)    │            │
     │             └────────────────────┘            │
     │                                               │
     ▼                                               ▼
┌──────────────┐                          ┌──────────────────┐
│ ArtistProfile│                          │     Client       │
│              │                          │                  │
│ id           │                          │ id               │
│ user_id (FK) │                          │ studio_id (FK)   │
│ bio          │                          │ fullName         │
│ styles[]     │                          │ email, phone     │
│ avatar_url   │                          │ medicalNotes     │
└──────────────┘                          │ tags[]           │
                                          └──────────────────┘
                                                   │
                                                   ▼
┌─────────────────────────────────┐      ┌────────────────────┐
│         Appointment             │      │      Payment       │
│                                 │      │                    │
│ id                              │─────►│ id                 │
│ studio_id (FK)                  │      │ appointment_id (FK)│
│ artist_id (FK → User)           │      │ amount             │
│ client_id (FK → Client)         │      │ method             │
│ scheduledAt                     │      │ paidAt             │
│ durationMin                     │      └────────────────────┘
│ status (pending|confirmed|...)  │
│ depositAmount, totalAmount      │
└─────────────────────────────────┘

┌──────────────────┐     ┌──────────────────┐
│  PortfolioItem   │     │  InventoryItem   │
│                  │     │                  │
│ id               │     │ id               │
│ artist_id (FK)   │     │ studio_id (FK)   │
│ studio_id (FK)   │     │ name, category   │
│ imageUrl         │     │ quantity, unit   │
│ style, tags[]    │     │ lowStockThreshold│
│ isPublic         │     └──────────────────┘
└──────────────────┘
```

### Tipos de PKs

Todas las entidades usan **UUID v4** como clave primaria para:
- Evitar enumeración de recursos (`GET /appointments/1`)
- Facilitar la generación de IDs en el cliente antes del persist
- Simplificar la migración futura a arquitecturas distribuidas

---

## 7. Multi-Tenancy

Negroni implementa **multi-tenancy por `studio_id`** (shared database, shared schema). Es el modelo más simple y costo-efectivo para el MVP.

### Principios de aislamiento

1. **Todas las entidades de negocio** tienen `studio_id` como FK y están indexadas por él.
2. **Todo query de servicio** debe recibir el `studio_id` del JWT y aplicarlo como filtro.
3. **El Guard `StudioContextGuard`** valida que el usuario tenga una membresía activa en el studio que está intentando acceder.

### Flujo de un request autenticado

```
1. Request con header: Authorization: Bearer <JWT>
2. JwtGuard valida el token → extrae { userId, studioId, role }
3. TenantGuard verifica StudioMembership.status === 'active' para ese (userId, studioId)
4. El studioId se inyecta al request context
5. El Service recibe el studioId y lo aplica en todos sus queries:
     em.find(Appointment, { studio: studioId, ... })
6. Ningún servicio puede acceder a datos de otro studio
```

### Evolución futura

Si Negroni escala significativamente, se puede migrar a **Row-Level Security (RLS) en PostgreSQL**, que delega el aislamiento de tenant a la base de datos. MikroORM es compatible con este enfoque.

---

## 8. Autenticación y Autorización

### Autenticación — JWT + Refresh Tokens

```
┌──────────┐                          ┌─────────────────┐
│ Frontend │                          │      API        │
└────┬─────┘                          └────────┬────────┘
     │  POST /api/v1/auth/login                │
     │  { email, password }           ────────►│
     │                                         │ bcrypt.compare()
     │  { accessToken, refreshToken } ◄────────│ JWTs firmados
     │                                         │
     │  GET /api/v1/appointments               │
     │  Authorization: Bearer <accessToken>   ─►│
     │                                         │ JwtGuard verifica
     │  200 + datos                   ◄────────│
     │                                         │
     │  POST /api/v1/auth/refresh              │
     │  { refreshToken }              ────────►│
     │  { accessToken (nuevo) }       ◄────────│
```

| Token | TTL | Almacenamiento |
|---|---|---|
| `accessToken` | 15 minutos | Memoria del frontend (no localStorage) |
| `refreshToken` | 7 días | `httpOnly` cookie (seguro contra XSS) |

### Autorización — RBAC

```typescript
// Roles base del MVP
enum StudioRole {
  FOUNDER = 'founder',   // Control total del tenant
  ARTIST  = 'artist',    // Scope limitado a sus propios recursos
}

// Uso en controladores
@UseGuards(JwtGuard, RolesGuard)
@Roles(StudioRole.FOUNDER)
@Delete(':artistId')
async removeArtist(@Param('artistId') id: string) { ... }
```

El JWT payload contiene: `{ sub: userId, studioId, role, iat, exp }`.

### Invitaciones de artistas

```
1. Founder POST /api/v1/studios/:id/invitations { email, commissionPct }
2. API genera un token firmado (JWT, TTL 72hs) y lo almacena en DB
3. API envía email al artista con link: https://app.negroni.ar/invite?token=<token>
4. Artista accede al link → frontend valida token con API
5. Artista completa registro (o hace login) → StudioMembership.status = 'active'
6. Token de invitación se invalida (one-time use)
```

---

## 9. Estructura del Módulo API

Cada módulo de dominio replica la misma estructura en tres capas. Ejemplo canónico con `appointments`:

```
api/
└── src/
    ├── main.ts                           ← Bootstrap de NestJS + Swagger
    ├── app.module.ts                     ← Módulo raíz, importa todo
    │
    ├── config/                           ← Variables de entorno tipadas (@nestjs/config)
    │   └── configuration.ts
    │
    ├── database/                         ← Setup de MikroORM
    │   ├── database.module.ts
    │   └── migrations/
    │
    ├── common/                           ← Cross-cutting (adaptadores compartidos)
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
    │
    │
    ├── appointments/                     ← Módulo de dominio (ejemplo canónico)
    │   ├── appointments.module.ts        ← Registra use cases + bindings de repositorios
    │   │
    │   ├── domain/                       ◄── CAPA 1: Núcleo (sin dependencias externas)
    │   │   ├── appointment.entity.ts     ← Entidad de dominio (clase TypeScript pura)
    │   │   ├── appointment-status.vo.ts  ← Value Object
    │   │   ├── appointment.repository.port.ts  ← Interfaz / Port
    │   │   └── appointment.exceptions.ts
    │   │
    │   ├── application/                  ◄── CAPA 2: Casos de Uso
    │   │   └── use-cases/
    │   │       ├── create-appointment.use-case.ts
    │   │       ├── cancel-appointment.use-case.ts
    │   │       ├── confirm-appointment.use-case.ts
    │   │       ├── list-appointments.use-case.ts
    │   │       └── get-appointment.use-case.ts
    │   │
    │   └── infrastructure/               ◄── CAPA 3: Adaptadores
    │       ├── http/                     ← Adaptadores de entrada (inbound)
    │       │   ├── appointments.controller.ts
    │       │   └── dto/
    │       │       ├── create-appointment.dto.ts
    │       │       ├── update-appointment.dto.ts
    │       │       └── appointment-response.dto.ts
    │       └── persistence/              ← Adaptadores de salida (outbound)
    │           ├── entities/
    │           │   └── appointment-orm.entity.ts   ← ORM entity con decoradores MikroORM
    │           ├── appointment.mapper.ts            ← Domain ↔ ORM ↔ DTO
    │           └── mikroorm-appointment.repository.ts  ← Implementa IAppointmentRepository
    │
    │
    ├── auth/                             ← Módulo de autenticación
    │   ├── auth.module.ts
    │   ├── domain/
    │   │   └── auth.exceptions.ts
    │   ├── application/
    │   │   └── use-cases/
    │   │       ├── login.use-case.ts
    │   │       ├── register.use-case.ts
    │   │       └── refresh-token.use-case.ts
    │   └── infrastructure/
    │       ├── http/
    │       │   ├── auth.controller.ts
    │       │   └── dto/
    │       └── strategies/
    │           └── jwt.strategy.ts
    │
    ├── studios/                          ← Multi-tenant: studios y membresías
    │   ├── studios.module.ts
    │   ├── domain/
    │   │   ├── studio.entity.ts
    │   │   ├── studio-membership.entity.ts
    │   │   └── studio.repository.port.ts
    │   ├── application/
    │   │   └── use-cases/
    │   └── infrastructure/
    │       ├── http/
    │       └── persistence/
    │
    ├── users/                            ← Perfil de usuario
    ├── artists/                          ← Perfiles de artistas
    ├── clients/                          ← CRM de clientes
    ├── billing/                          ← Pagos y señas
    ├── portfolio/                        ← Galería
    ├── inventory/                        ← Stock de insumos
    ├── reports/                          ← Dashboards y exportaciones
    ├── notifications/                    ← Email / WhatsApp (BullMQ + Nodemailer)
    └── uploads/                          ← Multer + S3/R2
```

### Registro de dependencias en el módulo

El `AppointmentsModule` es donde NestJS resuelve el binding entre el puerto (interfaz) y el adaptador (implementación):

```typescript
// api/src/appointments/appointments.module.ts
@Module({
  imports: [MikroOrmModule.forFeature([AppointmentOrmEntity])],
  controllers: [AppointmentsController],
  providers: [
    // Use Cases
    CreateAppointmentUseCase,
    CancelAppointmentUseCase,
    ListAppointmentsUseCase,
    GetAppointmentUseCase,
    // Binding puerto → adaptador
    {
      provide: APPOINTMENT_REPOSITORY,           // Symbol del port
      useClass: MikroOrmAppointmentRepository,   // Implementación concreta
    },
  ],
})
export class AppointmentsModule {}
```

### Convención de respuesta de API

Todas las respuestas siguen una estructura uniforme aplicada por el `TransformInterceptor`:

```json
// Éxito (2xx)
{
  "data": { ... },
  "meta": { "page": 1, "total": 42 }  // solo en listas paginadas
}

// Error (4xx / 5xx)
{
  "statusCode": 404,
  "error": "NOT_FOUND",
  "message": "El turno solicitado no existe"
}
```

---

## 10. Comunicación Frontend ↔ Backend

### Axios + React Query

El frontend NO llama directamente a la API desde los componentes. Todo pasa por **custom hooks** que encapsulan React Query:

```typescript
// site/src/features/appointments/hooks/use-appointments.ts
export function useAppointments(filters: AppointmentFilters) {
  return useQuery({
    queryKey: ['appointments', filters],
    queryFn: () => appointmentsApi.findAll(filters),
  });
}

// Uso en componente
function AgendaPage() {
  const { data, isLoading } = useAppointments({ date: today });
}
```

### Instancia de Axios centralizada

```typescript
// site/src/lib/axios.ts
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,  // para las httpOnly cookies del refreshToken
});

// Interceptor de refresh automático
api.interceptors.response.use(null, async (error) => {
  if (error.response?.status === 401) {
    await refreshTokens();
    return api(error.config);
  }
  return Promise.reject(error);
});
```

---

## 11. Infraestructura y Entorno

### Entorno de desarrollo local

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: negroni_dev
      POSTGRES_USER: negroni
      POSTGRES_PASSWORD: secret
    ports: ["5432:5432"]
    volumes: ["postgres_data:/var/lib/postgresql/data"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
```

### Variables de entorno (`.env.example`)

```bash
# API
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000

# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=negroni_dev
DB_USER=negroni
DB_PASSWORD=secret

# JWT
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=change-me-in-production
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_URL=redis://localhost:6379

# Storage (S3 o Cloudflare R2)
STORAGE_BUCKET=negroni-dev
STORAGE_REGION=us-east-1
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_ENDPOINT=     # para R2: https://<account>.r2.cloudflarestorage.com

# Email (Resend o SendGrid)
MAIL_FROM=noreply@negroni.ar
RESEND_API_KEY=

# Frontend
VITE_API_URL=http://localhost:3000/api/v1
```

### Entornos

| Entorno | Backend | Frontend | BD |
|---|---|---|---|
| `development` | `localhost:3000` | `localhost:5173` | Docker Compose |
| `staging` | Railway / Fly.io | Vercel (preview) | Neon (PostgreSQL serverless) |
| `production` | Railway / Fly.io | Vercel | Neon / RDS |

---

## 12. Decisiones de Arquitectura (ADR)

Los ADRs se documentan como archivos individuales en [`docs/architecture/adr/`](./adr/). Cada archivo incluye contexto, decisión, motivos, consecuencias y alternativas consideradas.

| ADR | Título | Estado |
|---|---|---|
| [ADR-001](./adr/ADR-001-monorepo-sin-workspace-manager.md) | Monorepo sin workspace manager | Aceptado |
| [ADR-002](./adr/ADR-002-mikroorm-sobre-typeorm.md) | MikroORM sobre TypeORM | Aceptado |
| [ADR-003](./adr/ADR-003-multitenancy-studio-id-shared-schema.md) | Multi-tenancy por `studio_id` (shared schema) | Aceptado |
| [ADR-004](./adr/ADR-004-uuid-v4-primary-keys.md) | UUID v4 como PK universal | Aceptado |
| [ADR-005](./adr/ADR-005-refresh-token-httponly-cookie.md) | Refresh Token en httpOnly Cookie | Aceptado |
| [ADR-006](./adr/ADR-006-bullmq-jobs-asincronos.md) | BullMQ para jobs asíncronos | Aceptado |
| [ADR-007](./adr/ADR-007-arquitectura-hexagonal.md) | Arquitectura Hexagonal (Ports & Adapters) | Aceptado |

> 📌 Para agregar un nuevo ADR: crear `adr/ADR-NNN-titulo-kebab-case.md` siguiendo la estructura de los existentes (Contexto, Decisión, Motivos, Consecuencias, Alternativas consideradas) y agregar una fila a la tabla de arriba.
