# API Backend — Detailed Reference

## Domain entity template

```ts
// src/clients/domain/client.entity.ts
// Pure TypeScript — zero MikroORM decorators, zero @ApiProperty, zero @Injectable
import { DomainEntity } from '@/common/domain';

export class Client extends DomainEntity {
  constructor(
    id: string,
    public readonly studioId: string,
    public fullName: string,
    public email: string | undefined,
    public phone: string | undefined,
    public medicalNotes: string | undefined,
    public tags: string[],
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
```

Rules:
- Extends `DomainEntity` from `@/common/domain` (provides `id`, `createdAt`, `updatedAt`)
- No MikroORM imports — zero `@Entity`, `@PrimaryKey`, `@Property` decorators
- Constructor receives all fields explicitly (strict TypeScript)
- Multi-tenant entities: always include `studioId: string` as a constructor param

---

## Repository port template

```ts
// src/clients/domain/client.repository.port.ts
import { Client } from './client.entity';

export const CLIENT_REPOSITORY = Symbol('IClientRepository');

export interface IClientRepository {
  findAllByStudio(studioId: string): Promise<Client[]>;
  findByIdAndStudio(id: string, studioId: string): Promise<Client | null>;
  save(client: Client): Promise<Client>;
  delete(client: Client): Promise<void>;
}
```

---

## Domain exceptions template

```ts
// src/clients/domain/client.exceptions.ts
import { NotFoundException } from '@nestjs/common';

export class ClientNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Client ${id} not found`);
  }
}
```

---

## Use case template

```ts
// src/clients/application/use-cases/create-client.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from '@/common/domain';
import { IClientRepository, CLIENT_REPOSITORY } from '../../domain/client.repository.port';
import { Client } from '../../domain/client.entity';

export interface CreateClientInput {
  studioId: string;
  fullName: string;
  email?: string;
  phone?: string;
}

@Injectable()
export class CreateClientUseCase implements UseCase<CreateClientInput, Client> {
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

Rules:
- `@Injectable()` — must be in providers list of the module
- `@Inject(TOKEN)` with `Symbol` token — never inject concrete class
- `implements UseCase<TInput, TOutput>` from `@/common/domain`
- No `EntityManager` — only the port interface
- `crypto.randomUUID()` for PKs — never `uuid` package

---

## ORM entity template (infrastructure layer)

```ts
// src/clients/infrastructure/persistence/entities/client-orm.entity.ts
import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { StudioOrmEntity } from '@/studios/infrastructure/persistence/entities/studio-orm.entity';

@Entity({ tableName: 'client' })
export class ClientOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @Property()
  studioId!: string;

  @ManyToOne(() => StudioOrmEntity)
  studio!: StudioOrmEntity;

  @Property()
  fullName!: string;

  @Property({ nullable: true })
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

Rules:
- File name: `<entity>-orm.entity.ts`, class name: `XxxOrmEntity`
- Lives only in `infrastructure/persistence/entities/`
- PK: `@PrimaryKey({ type: 'uuid' })` with `id!: string` — no default, mapper sets it
- Always include explicit `studioId` FK column alongside `@ManyToOne` relation
- Import cross-module ORM entities via `@/` alias

---

## Mapper template

```ts
// src/clients/infrastructure/persistence/client.mapper.ts
import { Client } from '../../domain/client.entity';
import { ClientOrmEntity } from './entities/client-orm.entity';

export class ClientMapper {
  static toDomain(orm: ClientOrmEntity): Client {
    return new Client(
      orm.id,
      orm.studioId,
      orm.fullName,
      orm.email,
      orm.phone,
      orm.medicalNotes,
      orm.tags ?? [],
      orm.createdAt,
      orm.updatedAt,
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

---

## Repository implementation template

```ts
// src/clients/infrastructure/persistence/mikroorm-client.repository.ts
import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { IClientRepository } from '../../domain/client.repository.port';
import { Client } from '../../domain/client.entity';
import { ClientOrmEntity } from './entities/client-orm.entity';
import { ClientMapper } from './client.mapper';

@Injectable()
export class MikroOrmClientRepository implements IClientRepository {
  constructor(private readonly em: EntityManager) {}

  async findAllByStudio(studioId: string): Promise<Client[]> {
    const orms = await this.em.find(ClientOrmEntity, { studioId });
    return orms.map(ClientMapper.toDomain);
  }

  async findByIdAndStudio(id: string, studioId: string): Promise<Client | null> {
    const orm = await this.em.findOne(ClientOrmEntity, { id, studioId });
    return orm ? ClientMapper.toDomain(orm) : null;
  }

  async save(client: Client): Promise<Client> {
    const orm = ClientMapper.toOrm(client);
    await this.em.upsert(ClientOrmEntity, orm);
    return client;
  }

  async delete(client: Client): Promise<void> {
    const ref = this.em.getReference(ClientOrmEntity, client.id);
    await this.em.removeAndFlush(ref);
  }
}
```

---

## DTO template (class-validator)

```ts
// src/clients/infrastructure/http/dto/create-client.dto.ts
import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClientDto {
  @ApiProperty({ description: 'Full name of the client' })
  @IsString()
  @MinLength(2)
  fullName!: string;

  @ApiPropertyOptional()
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  phone?: string;
}
```

---

## Controller template

```ts
// src/clients/infrastructure/http/clients.controller.ts
import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtGuard } from '@/common/guards/jwt.guard';
import { StudioContextGuard } from '@/common/guards/studio-context.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { CreateClientUseCase } from '../../application/use-cases/create-client.use-case';
import { FindClientsByStudioUseCase } from '../../application/use-cases/find-clients-by-studio.use-case';
import { FindClientByIdUseCase } from '../../application/use-cases/find-client-by-id.use-case';
import { DeleteClientUseCase } from '../../application/use-cases/delete-client.use-case';
import { CreateClientDto } from './dto/create-client.dto';

@ApiTags('clients')
@ApiBearerAuth()
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/clients')
export class ClientsController {
  constructor(
    private readonly createClient: CreateClientUseCase,
    private readonly findClients: FindClientsByStudioUseCase,
    private readonly findClientById: FindClientByIdUseCase,
    private readonly deleteClient: DeleteClientUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all clients for a studio' })
  findAll(@Param('studioId') studioId: string) {
    return this.findClients.execute({ studioId });
  }

  @Get(':id')
  findOne(@Param('studioId') studioId: string, @Param('id') id: string) {
    return this.findClientById.execute({ id, studioId });
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Param('studioId') studioId: string,
    @Body() dto: CreateClientDto,
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.createClient.execute({ studioId, ...dto });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('studioId') studioId: string,
    @Param('id') id: string,
  ) {
    return this.deleteClient.execute({ id, studioId });
  }
}
```

---

## Module template

```ts
// src/clients/clients.module.ts
import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { CLIENT_REPOSITORY } from './domain/client.repository.port';
import { MikroOrmClientRepository } from './infrastructure/persistence/mikroorm-client.repository';
import { ClientOrmEntity } from './infrastructure/persistence/entities/client-orm.entity';
import { CreateClientUseCase } from './application/use-cases/create-client.use-case';
import { FindClientsByStudioUseCase } from './application/use-cases/find-clients-by-studio.use-case';
import { FindClientByIdUseCase } from './application/use-cases/find-client-by-id.use-case';
import { DeleteClientUseCase } from './application/use-cases/delete-client.use-case';
import { ClientsController } from './infrastructure/http/clients.controller';

@Module({
  imports: [MikroOrmModule.forFeature([ClientOrmEntity])],
  // Port → Adapter binding
  providers: [
    { provide: CLIENT_REPOSITORY, useClass: MikroOrmClientRepository },
    // Use cases
    CreateClientUseCase,
    FindClientsByStudioUseCase,
    FindClientByIdUseCase,
    DeleteClientUseCase,
  ],
  controllers: [ClientsController],
  // Export use cases (and optionally token) if other modules need them
  exports: [FindClientByIdUseCase],
  // ⚠️ NEVER add exports: [MikroOrmModule] — causes UnknownExportException
})
export class ClientsModule {}
```

---
```

---

## DatabaseModule pattern

```ts
// src/database/database.module.ts
// ⚠️ driver must be at BOTH the root level AND inside useFactory return
@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      driver: PostgreSqlDriver,           // ← required at root level (token resolution)
      useFactory: (config: ConfigService<AppConfig>) => {
        const db = config.get('database', { infer: true });
        return {
          driver: PostgreSqlDriver,       // ← also required inside useFactory (MikroORM init)
          host: db?.host ?? 'localhost',
          // ...
        };
      },
      inject: [ConfigService],
    }),
  ],
  // ⚠️ No exports needed — EntityManager is globally available after forRootAsync
})
export class DatabaseModule {}
```

---

## Guards usage reference

```ts
// Authentication only
@UseGuards(JwtGuard)

// Authentication + role check (FOUNDER only)
@UseGuards(JwtGuard, RolesGuard)
@Roles(StudioRole.FOUNDER)

// Authentication + active studio membership validation
@UseGuards(JwtGuard, StudioContextGuard)

// All three: auth + role + studio context
@UseGuards(JwtGuard, RolesGuard, StudioContextGuard)
@Roles(StudioRole.FOUNDER)

// Access JWT payload in handler
@CurrentUser() user: JwtPayload
// JwtPayload: { sub: string, studioId: string, role: StudioRole, iat?: number, exp?: number }
```

---

## Notifications template

```ts
// Adding a new job type
// 1. In notifications.constants.ts
export enum NotificationJob {
  SEND_INVITATION = 'send-invitation',
  SEND_APPOINTMENT_REMINDER = 'send-appointment-reminder',
  SEND_MY_NEW_JOB = 'send-my-new-job',          // ← add here
}

export interface SendMyNewJobPayload {
  recipientEmail: string;
  someData: string;
}

// 2. In notifications.service.ts
async sendMyNewJob(payload: SendMyNewJobPayload): Promise<void> {
  await this.notificationQueue.add(NotificationJob.SEND_MY_NEW_JOB, payload, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
  });
}

// 3. In notifications.processor.ts
@Process(NotificationJob.SEND_MY_NEW_JOB)
async handleMyNewJob(job: Job<SendMyNewJobPayload>): Promise<void> {
  const { recipientEmail, someData } = job.data;
  // TODO: implement Resend/Nodemailer call
  this.logger.log(`[STUB] Sending my-new-job to ${recipientEmail}`);
}
```

---

## Auth flow reference

```
POST /api/v1/auth/register
  Body: { email, password, fullName, studioName, studioSlug }
  → Creates User + Studio + StudioMembership(FOUNDER, active)
  → Returns: { data: { accessToken } } + sets refreshToken cookie

POST /api/v1/auth/login
  Body: { email, password }
  → Returns: { data: { accessToken } } + sets refreshToken cookie

POST /api/v1/auth/refresh
  (reads refreshToken from httpOnly cookie)
  → Returns: { data: { accessToken } }

POST /api/v1/auth/logout
  → Clears refreshToken cookie
```

Access token (JWT Bearer) lifetime: `JWT_EXPIRES_IN` (default `15m`)
Refresh token lifetime: `JWT_REFRESH_EXPIRES_IN` (default `7d`)

---

## Environment variables reference

```bash
NODE_ENV=development
PORT=3001

DB_HOST=localhost
DB_PORT=5432
DB_NAME=negroni_dev
DB_USER=negroni
DB_PASSWORD=secret

JWT_SECRET=<min 32 chars>
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=<min 32 chars>
JWT_REFRESH_EXPIRES_IN=7d

REDIS_URL=redis://localhost:6379

APP_URL=http://localhost:5173      # CORS allowed origin

STORAGE_BUCKET=negroni-dev         # S3/R2 (optional in dev)
STORAGE_REGION=us-east-1
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_ENDPOINT=

MAIL_FROM=noreply@negroni.ar
RESEND_API_KEY=
```

All accessed via `ConfigService<AppConfig>` — never `process.env` directly in code.

---

## Domain types reference (hexagonal naming)

| Domain Entity | ORM Entity | Repository Token | Key domain fields |
|---|---|---|---|
| `User` | `UserOrmEntity` | `USER_REPOSITORY` | `email`, `passwordHash`, `fullName` |
| `Studio` | `StudioOrmEntity` | `STUDIO_REPOSITORY` | `name`, `slug`, `founderId`, `plan` |
| `StudioMembership` | `StudioMembershipOrmEntity` | `STUDIO_MEMBERSHIP_REPOSITORY` | `studioId`, `userId`, `role` (StudioRole), `status`, `commissionPct` |
| `ArtistProfile` | `ArtistProfileOrmEntity` | `ARTIST_PROFILE_REPOSITORY` | `userId`, `studioId`, `bio`, `styles`, `isAvailable` |
| `Client` | `ClientOrmEntity` | `CLIENT_REPOSITORY` | `studioId`, `fullName`, `email`, `phone`, `medicalNotes`, `tags` |
| `Appointment` | `AppointmentOrmEntity` | `APPOINTMENT_REPOSITORY` | `studioId`, `artistId`, `clientId`, `scheduledAt`, `status` (AppointmentStatus) |
| `Payment` | `PaymentOrmEntity` | `PAYMENT_REPOSITORY` | `appointmentId`, `amount`, `method` (cash/card/transfer), `paidAt` |
| `PortfolioItem` | `PortfolioItemOrmEntity` | `PORTFOLIO_ITEM_REPOSITORY` | `studioId`, `artistId`, `imageUrl`, `style`, `isPublic` |
| `InventoryItem` | `InventoryItemOrmEntity` | `INVENTORY_ITEM_REPOSITORY` | `studioId`, `name`, `category`, `quantity`, `unit`, `lowStockThreshold` |
