# API Backend — Detailed Reference

## Entity template

```ts
// src/clients/entities/client.entity.ts
import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { Studio } from '@/studios/entities/studio.entity';

@Entity()
export class Client {
  @PrimaryKey()
  id: string = crypto.randomUUID();

  @Property()
  studioId!: string;

  @ManyToOne(() => Studio)
  studio!: Studio;

  @Property()
  fullName!: string;

  @Property({ nullable: true })
  email?: string;

  @Property({ nullable: true })
  phone?: string;

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
```

Rules:
- File name: `kebab-case.entity.ts`
- PK: `crypto.randomUUID()` — never `uuid` package, never `@PrimaryGeneratedColumn`
- Always include `createdAt` + `updatedAt` with `new Date()` defaults
- Multi-tenant entities: always include `studioId: string` FK

---

## DTO template (class-validator)

```ts
// src/clients/dto/create-client.dto.ts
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

## Service template

```ts
// src/clients/clients.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';

@Injectable()
export class ClientsService {
  constructor(private readonly em: EntityManager) {}

  async findAll(studioId: string): Promise<Client[]> {
    return this.em.find(Client, { studioId });
  }

  async findOne(studioId: string, id: string): Promise<Client> {
    const client = await this.em.findOne(Client, { id, studioId });
    if (!client) throw new NotFoundException(`Client ${id} not found`);
    return client;
  }

  async create(studioId: string, dto: CreateClientDto): Promise<Client> {
    const now = new Date();
    const client = this.em.create(Client, {
      ...dto,
      studioId,
      createdAt: now,
      updatedAt: now,
    });
    await this.em.persistAndFlush(client);
    return client;
  }

  async update(studioId: string, id: string, dto: Partial<CreateClientDto>): Promise<Client> {
    const client = await this.findOne(studioId, id);
    this.em.assign(client, { ...dto, updatedAt: new Date() });
    await this.em.flush();
    return client;
  }

  async remove(studioId: string, id: string): Promise<void> {
    const client = await this.findOne(studioId, id);
    await this.em.removeAndFlush(client);
  }
}
```

---

## Controller template

```ts
// src/clients/clients.controller.ts
import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtGuard } from '@/common/guards/jwt.guard';
import { StudioContextGuard } from '@/common/guards/studio-context.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { JwtPayload } from '@/common/decorators/current-user.decorator';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';

@ApiTags('clients')
@ApiBearerAuth()
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'List all clients for a studio' })
  findAll(@Param('studioId') studioId: string) {
    return this.clientsService.findAll(studioId);
  }

  @Get(':id')
  findOne(@Param('studioId') studioId: string, @Param('id') id: string) {
    return this.clientsService.findOne(studioId, id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Param('studioId') studioId: string,
    @Body() dto: CreateClientDto,
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.clientsService.create(studioId, dto);
  }

  @Patch(':id')
  update(
    @Param('studioId') studioId: string,
    @Param('id') id: string,
    @Body() dto: Partial<CreateClientDto>,
  ) {
    return this.clientsService.update(studioId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('studioId') studioId: string, @Param('id') id: string) {
    return this.clientsService.remove(studioId, id);
  }
}
```

---

## Module template

```ts
// src/clients/clients.module.ts
import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Client } from './entities/client.entity';
import { ClientsService } from './clients.service';
import { ClientsController } from './clients.controller';

@Module({
  imports: [MikroOrmModule.forFeature([Client])],
  // ⚠️ NEVER add exports: [MikroOrmModule] — causes UnknownExportException
  providers: [ClientsService],
  controllers: [ClientsController],
  exports: [ClientsService],
})
export class ClientsModule {}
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

## Domain types reference (entities)

| Entity | Key fields |
|---|---|
| `User` | `id`, `email`, `password` (@Exclude), `fullName` |
| `Studio` | `id`, `name`, `slug` (unique), `founderId`, `plan` |
| `StudioMembership` | `studioId`, `userId`, `role` (StudioRole), `status`, `commissionPct` |
| `ArtistProfile` | `userId`, `bio`, `styles`, `avatarUrl`, `isActive` |
| `Client` | `studioId`, `fullName`, `email`, `phone`, `medicalNotes`, `classification` |
| `Appointment` | `studioId`, `artistId`, `clientId`, `scheduledAt`, `durationMin`, `status` (AppointmentStatus) |
| `Payment` | `studioId`, `appointmentId`, `amount`, `method` (cash/card/transfer), `paidAt` |
| `PortfolioItem` | `studioId`, `artistId`, `imageUrl`, `title`, `styles` |
| `InventoryItem` | `studioId`, `name`, `quantity`, `unit`, `minStock`, `category` |
