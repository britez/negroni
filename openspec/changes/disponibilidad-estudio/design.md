# BE Design — US-110: Disponibilidad del Estudio

**Spec origen:** openspec/changes/disponibilidad-estudio/specs/backend/spec.md
**Stack:** NestJS + MikroORM (nodejs-ts)
**Patrón:** hexagonal
**Fecha:** 2026-03-19

---

## Estructura de archivos

### Capa domain

| Acción | Archivo | Qué cambia |
|---|---|---|
| CREAR | `api/src/domain/studios/studio-availability.entity.ts` | Entidad `StudioAvailability`, tipos `DayOfWeek` y `DaySchedule` |
| CREAR | `api/src/domain/studios/studio-availability.repository.port.ts` | Puerto `IStudioAvailabilityRepository` con símbolo `STUDIO_AVAILABILITY_REPOSITORY` |
| CREAR | `api/src/domain/studios/studio-availability.exceptions.ts` | Excepciones de dominio: `StudioAvailabilityForbiddenException`, `StudioAvailabilityInvalidScheduleException` |
| MODIFICAR | `api/src/domain/appointments/appointment.repository.port.ts` | Agregar método `findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]>` |

### Capa application

| Acción | Archivo | Qué cambia |
|---|---|---|
| CREAR | `api/src/application/studios/use-cases/upsert-studio-availability.use-case.ts` | Use case + interface `UpsertStudioAvailabilityInput` |
| CREAR | `api/src/application/studios/use-cases/get-studio-availability.use-case.ts` | Use case + interface `GetStudioAvailabilityInput` |
| CREAR | `api/src/application/studios/use-cases/get-available-blocks.use-case.ts` | Use case + interfaces `GetAvailableBlocksInput` / `GetAvailableBlocksOutput` |
| CREAR | `api/src/application/studios/use-cases/upsert-studio-availability.use-case.spec.ts` | Unit tests del use case de upsert |
| CREAR | `api/src/application/studios/use-cases/get-available-blocks.use-case.spec.ts` | Unit tests del use case de bloques |
| CREAR | `api/src/application/studios/use-cases/get-studio-availability.use-case.spec.ts` | Unit tests del use case de get |

### Capa infrastructure — http

| Acción | Archivo | Qué cambia |
|---|---|---|
| CREAR | `api/src/infrastructure/studios/http/studio-availability.controller.ts` | Controller con los 3 endpoints de availability |
| CREAR | `api/src/infrastructure/studios/http/dto/upsert-availability.dto.ts` | DTOs: `DayScheduleDto`, `WeekScheduleDto`, `UpsertAvailabilityDto` |

### Capa infrastructure — persistence

| Acción | Archivo | Qué cambia |
|---|---|---|
| CREAR | `api/src/infrastructure/studios/persistence/entities/studio-availability-orm.entity.ts` | Entidad ORM `StudioAvailabilityOrmEntity` |
| CREAR | `api/src/infrastructure/studios/persistence/mikroorm-studio-availability.repository.ts` | Implementación `MikroOrmStudioAvailabilityRepository` |
| CREAR | `api/src/infrastructure/studios/persistence/studio-availability.mapper.ts` | Mapper dominio ↔ ORM |
| MODIFICAR | `api/src/infrastructure/appointments/persistence/mikroorm-appointment.repository.ts` | Implementar `findByStudioAndDate` |

### Módulos

| Acción | Archivo | Qué cambia |
|---|---|---|
| MODIFICAR | `api/src/infrastructure/persistence.module.ts` | Registrar `StudioAvailabilityOrmEntity` en `forFeature` + binding `STUDIO_AVAILABILITY_REPOSITORY` |
| MODIFICAR | `api/src/application.module.ts` | Importar y registrar los 3 use cases nuevos en `USE_CASES` |
| MODIFICAR | `api/src/infrastructure.module.ts` | Registrar `StudioAvailabilityController` en `controllers` |

### Migración

| Acción | Archivo | Qué cambia |
|---|---|---|
| GENERAR | `api/src/database/migrations/Migration<timestamp>.ts` | Crear tabla `studio_availability` |

---

## Interfaces y contratos

### `domain/studios/studio-availability.entity.ts`

```typescript
import { DomainEntity } from '@/common/domain';

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const DAY_OF_WEEK_ORDER: DayOfWeek[] = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
];

export interface DaySchedule {
  enabled: boolean;
  openTime: string;   // HH:mm — ej: "10:00"
  closeTime: string;  // HH:mm — ej: "20:00"
}

export class StudioAvailability extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public schedule: Record<DayOfWeek, DaySchedule>,
    public defaultBlockMin: number,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
```

### `domain/studios/studio-availability.repository.port.ts`

```typescript
import { StudioAvailability } from './studio-availability.entity';

export const STUDIO_AVAILABILITY_REPOSITORY = Symbol('IStudioAvailabilityRepository');

export interface IStudioAvailabilityRepository {
  findByStudio(studioId: string): Promise<StudioAvailability | null>;
  save(availability: StudioAvailability): Promise<StudioAvailability>;
}
```

### `domain/studios/studio-availability.exceptions.ts`

```typescript
import { ForbiddenException, BadRequestException } from '@nestjs/common';

export class StudioAvailabilityForbiddenException extends ForbiddenException {
  constructor() {
    super('Solo el founder puede modificar la disponibilidad del estudio');
  }
}

export class StudioAvailabilityInvalidScheduleException extends BadRequestException {
  constructor(day: string) {
    super(`El horario de cierre debe ser posterior al de apertura en el día ${day}`);
  }
}
```

### `domain/appointments/appointment.repository.port.ts` — modificación

```typescript
// Agregar al interface IAppointmentRepository existente:
findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]>;
// date formato YYYY-MM-DD; devuelve appointments cuyo scheduledAt cae en ese día UTC
```

### `application/studios/use-cases/upsert-studio-availability.use-case.ts`

```typescript
export interface UpsertStudioAvailabilityInput {
  studioId:        string;
  requesterId:     string;
  schedule:        Record<DayOfWeek, DaySchedule>;
  defaultBlockMin: 15 | 30 | 60 | 90 | 120;
}

// Output: Promise<StudioAvailability>
// Errors: StudioNotFoundException | StudioAvailabilityForbiddenException
//         | StudioAvailabilityInvalidScheduleException
```

### `application/studios/use-cases/get-studio-availability.use-case.ts`

```typescript
export interface GetStudioAvailabilityInput {
  studioId: string;
}

// Output: Promise<StudioAvailability | null>
// Errors: StudioNotFoundException
```

### `application/studios/use-cases/get-available-blocks.use-case.ts`

```typescript
export interface GetAvailableBlocksInput {
  studioId: string;
  date:     string; // YYYY-MM-DD — validado en controller antes de llegar aquí
}

export interface TimeBlock {
  startTime: string;  // HH:mm
  endTime:   string;  // HH:mm
  available: boolean;
}

export interface GetAvailableBlocksOutput {
  date:            string;
  dayOfWeek:       DayOfWeek;
  defaultBlockMin: number | null;
  blocks:          TimeBlock[];
}

// Output: Promise<GetAvailableBlocksOutput>
// Errors: StudioNotFoundException
```

### `infrastructure/studios/http/dto/upsert-availability.dto.ts`

```typescript
import { Type } from 'class-transformer';
import {
  IsBoolean, IsString, Matches, ValidateNested, IsInt, IsIn,
  ValidateIf,
} from 'class-validator';

export class DayScheduleDto {
  @IsBoolean()
  enabled!: boolean;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  openTime!: string;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  closeTime!: string;
}

export class WeekScheduleDto {
  @ValidateNested()
  @Type(() => DayScheduleDto)
  monday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  tuesday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  wednesday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  thursday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  friday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  saturday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  sunday!: DayScheduleDto;
}

export class UpsertAvailabilityDto {
  @ValidateNested()
  @Type(() => WeekScheduleDto)
  schedule!: WeekScheduleDto;

  @IsInt()
  @IsIn([15, 30, 60, 90, 120])
  defaultBlockMin!: number;
}
```

### `infrastructure/studios/persistence/entities/studio-availability-orm.entity.ts`

```typescript
import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { StudioOrmEntity } from './studio-orm.entity';
import { DaySchedule, DayOfWeek } from '@/domain/studios/studio-availability.entity';

@Entity({ tableName: 'studio_availability' })
export class StudioAvailabilityOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id', unique: true })
  studioId!: string;

  @Property({ type: 'json' })
  schedule!: Record<DayOfWeek, DaySchedule>;

  @Property()
  defaultBlockMin!: number;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
```

### `infrastructure/studios/persistence/studio-availability.mapper.ts`

```typescript
// Patrón idéntico a StudioMapper
export class StudioAvailabilityMapper {
  static toDomain(orm: StudioAvailabilityOrmEntity): StudioAvailability
  static toOrm(domain: StudioAvailability): StudioAvailabilityOrmEntity
}
```

### `infrastructure/studios/http/studio-availability.controller.ts`

```typescript
@ApiTags('studios')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/availability')
export class StudioAvailabilityController {
  constructor(
    private readonly getStudioAvailabilityUseCase: GetStudioAvailabilityUseCase,
    private readonly upsertStudioAvailabilityUseCase: UpsertStudioAvailabilityUseCase,
    private readonly getAvailableBlocksUseCase: GetAvailableBlocksUseCase,
  ) {}

  @Get()
  getAvailability(@Param('studioId') studioId: string)

  @Put()
  upsertAvailability(
    @Param('studioId') studioId: string,
    @Body() dto: UpsertAvailabilityDto,
    @CurrentUser() user: JwtPayload,
  )

  @Get('blocks')
  getBlocks(
    @Param('studioId') studioId: string,
    @Query('date') date: string,
  )
  // Valida formato de date antes de llamar al use case.
  // Si ausente o formato inválido → throw BadRequestException con
  // code STUDIO_AVAILABILITY_INVALID_DATE antes de invocar el use case.
}
```

---

## Flujo de datos

### PUT /studios/:studioId/availability

```
HTTP Request
  │
  ▼
StudioAvailabilityController.upsertAvailability()
  │  Traduce DTO → UpsertStudioAvailabilityInput
  │  Extrae requesterId de JwtPayload.sub
  │
  ▼
UpsertStudioAvailabilityUseCase.execute(input)
  │
  ├─ IStudioRepository.findById(studioId)
  │    └─ null → StudioNotFoundException (404)
  │
  ├─ IStudioMembershipRepository.findByUserAndStudio(requesterId, studioId)
  │    └─ null | role != FOUNDER → StudioAvailabilityForbiddenException (403)
  │
  ├─ Validar openTime < closeTime para días enabled
  │    └─ falla → StudioAvailabilityInvalidScheduleException (400)
  │
  ├─ IStudioAvailabilityRepository.findByStudio(studioId)
  │    ├─ null → new StudioAvailability(crypto.randomUUID(), ...)
  │    └─ existe → mutar campos del dominio existente
  │
  └─ IStudioAvailabilityRepository.save(availability)
       └─ retorna StudioAvailability
  │
  ▼
Controller serializa → { data: StudioAvailabilityData }
  │
  ▼
HTTP 200 Response
```

### GET /studios/:studioId/availability/blocks?date=YYYY-MM-DD

```
HTTP Request
  │
  ▼
StudioAvailabilityController.getBlocks()
  │  Valida formato date (regex) → 400 si inválido
  │
  ▼
GetAvailableBlocksUseCase.execute({ studioId, date })
  │
  ├─ IStudioRepository.findById(studioId)
  │    └─ null → StudioNotFoundException (404)
  │
  ├─ IStudioAvailabilityRepository.findByStudio(studioId)
  │    └─ null → retorna { blocks: [], defaultBlockMin: null, ... }
  │
  ├─ Determinar dayOfWeek de la fecha
  │
  ├─ schedule[dayOfWeek].enabled === false → retorna { blocks: [], ... }
  │
  ├─ Generar bloques desde openTime hasta closeTime con paso defaultBlockMin
  │    Regla: bloque [start, end) se incluye solo si end <= closeTime
  │
  ├─ IAppointmentRepository.findByStudioAndDate(studioId, date)
  │    solo status != 'cancelled'
  │
  └─ Para cada bloque: marcar available=false si
       ∃ appointment cuyo intervalo [apt.time, apt.time+durationMin)
       solapa con [bloque.start, bloque.end)
       Solapamiento: a < d && c < b  (intervalos semiabiertos)
  │
  ▼
Controller serializa → { data: AvailableBlocksResponse }
  │
  ▼
HTTP 200 Response
```

### GET /studios/:studioId/availability

```
HTTP Request
  │
  ▼
StudioAvailabilityController.getAvailability()
  │
  ▼
GetStudioAvailabilityUseCase.execute({ studioId })
  │
  ├─ IStudioRepository.findById(studioId)
  │    └─ null → StudioNotFoundException (404)
  │
  └─ IStudioAvailabilityRepository.findByStudio(studioId)
       ├─ null → retorna null
       └─ existe → retorna StudioAvailability
  │
  ▼
Controller serializa → { data: StudioAvailabilityData | null }
  │
  ▼
HTTP 200 Response
```

---

## Decisiones de arquitectura

### D1 — Controller separado `StudioAvailabilityController` en lugar de extender `StudiosController`

```
Decisión: Crear StudioAvailabilityController independiente, no agregar métodos a StudiosController.
Contexto: La US menciona "agregar endpoints en StudiosController (o crear StudioAvailabilityController)".
Opciones consideradas:
  A) Extender StudiosController → más simple, menos archivos
  B) Nuevo StudioAvailabilityController → cohesión por responsabilidad
Elegida: B
Razón: StudiosController ya maneja 2 endpoints (lista + detalle de studio). Los 3 endpoints
       nuevos son de un sub-recurso distinto (/studios/:id/availability). Separarlos sigue
       el principio de responsabilidad única y facilita el crecimiento futuro (ej: agregar
       disponibilidad por artista sin tocar el controller de studio base).
       El patrón del proyecto ya muestra esta separación: AppointmentsController existe
       separado de StudiosController aunque sus rutas empiezan con /studios/:studioId/.
```

### D2 — Validación de `date` en controller, no en DTO

```
Decisión: Validar el formato YYYY-MM-DD del query param `date` en el controller
          con un guard/validación explícita, antes de invocar el use case.
Contexto: Los query params individuales (string) no pasan por ValidationPipe con class-validator
          a menos que se envuelvan en un DTO de query. Un DTO de query para un solo campo
          es overhead innecesario.
Opciones consideradas:
  A) Crear GetBlocksQueryDto con @Matches() → correcto pero verboso para 1 campo
  B) Validar en controller con regex antes de llamar use case → directo, legible
Elegida: B
Razón: Mantiene el contrato del use case limpio (recibe date ya validado). La validación
       de formato es responsabilidad de la capa HTTP — si el formato es inválido, el use
       case nunca llega a ejecutarse. Se puede evolucionar a DTO si se agregan más params.
```

### D3 — `findByStudioAndDate` usa filtro por rango de fechas en DB (no carga todo en memoria)

```
Decisión: Implementar findByStudioAndDate con una query que filtra en la base de datos
          usando un rango de timestamps para el día completo.
Contexto: scheduledAt es un Date (timestamp) en la entidad Appointment. Para filtrar
          por día (YYYY-MM-DD) hay que convertir a rango [00:00:00, 23:59:59] UTC.
Opciones consideradas:
  A) Usar findByStudio() y filtrar en memoria → simple pero O(n) sobre todos los
     appointments del estudio, inaceptable en producción
  B) Query con $gte/$lt sobre scheduledAt para el día → eficiente, índice en scheduledAt
Elegida: B
Razón: Práctica innegociable de redbee: no cargar datos innecesarios. La opción A
       sería deuda técnica desde el día 1. MikroORM soporta $gte/$lt nativamente.
```

### D4 — `studioId` en `StudioAvailabilityOrmEntity` tiene constraint `unique`

```
Decisión: El campo studio_id en la tabla studio_availability tiene un índice UNIQUE.
Contexto: La relación es 1:1 (un estudio tiene exactamente una configuración de disponibilidad).
Opciones consideradas:
  A) Sin unique constraint → depende de la lógica de aplicación para evitar duplicados
  B) unique: true en ORM → la DB garantiza la invariante estructuralmente
Elegida: B
Razón: La DB debe ser la última línea de defensa. El upsert usa findByStudio() antes
       de crear, pero una race condition en concurrencia podría romper eso. El unique
       constraint lo evita con un error de DB que el use case puede capturar.
```

### D5 — Los tipos `DayOfWeek` y `DaySchedule` viven en el dominio, no en un archivo compartido

```
Decisión: DayOfWeek y DaySchedule se definen en domain/studios/studio-availability.entity.ts
          y los DTOs los reutilizan importándolos.
Contexto: Estos tipos existen en el US tanto en la sección FE como BE.
Opciones consideradas:
  A) Definirlos en un archivo shared/ accesible por ambos mundos
  B) Definirlos en el dominio BE, el FE los deriva del OpenAPI generado
Elegida: B
Razón: El scope de este agente es backend. El FE-AGENT debe consumir los tipos
       desde el contrato OpenAPI (o generarlos con openapi-typescript), no
       importar directamente del BE. El dominio BE es la fuente de verdad.
```

---

## Estrategia de testing

### Unit tests (co-locados con los use cases, patrón existente en el proyecto)

```
Ubicación: mismo directorio que el use case, sufijo .spec.ts
Convención: api/src/application/studios/use-cases/{use-case-name}.use-case.spec.ts
Framework: Jest + NestJS Testing (Test.createTestingModule)
```

**UpsertStudioAvailabilityUseCase** — `upsert-studio-availability.use-case.spec.ts`

| Escenario | Qué se mockea |
|---|---|
| 1.1 Crear config nueva | studioRepo.findById → Studio; membershipRepo → FOUNDER; availabilityRepo.findByStudio → null |
| 1.2 Actualizar existente (upsert) | availabilityRepo.findByStudio → StudioAvailability existente |
| 1.3 Requester con rol ARTIST | membershipRepo → StudioMembership con role=ARTIST → expect ForbiddenException |
| 1.4 Estudio no existe | studioRepo.findById → null → expect StudioNotFoundException |
| 1.5 openTime >= closeTime en día enabled | expect StudioAvailabilityInvalidScheduleException |

Mocks: `IStudioRepository`, `IStudioMembershipRepository`, `IStudioAvailabilityRepository` — todos mocks Jest (`jest.fn()`), ninguna DB real.

**GetAvailableBlocksUseCase** — `get-available-blocks.use-case.spec.ts`

| Escenario | Input clave |
|---|---|
| 2.1 Día habilitado sin appointments | openTime=10:00, closeTime=13:00, blockMin=60, 0 appointments → 3 bloques todos true |
| 2.2 Appointment que ocupa bloques | blockMin=90, appointment 11:30 dur=120 → bloque [11:30-13:00] false |
| 2.3 Día no habilitado | saturday.enabled=false → blocks=[] |
| 2.4 Sin config de disponibilidad | availabilityRepo → null → blocks=[], defaultBlockMin=null |
| 2.5 Bloque al límite no cabe | openTime=10:00, closeTime=11:30, blockMin=60 → 1 bloque, [11:00-12:00] excluido |
| 2.6 Appointment cancelado | status=cancelled → bloque sigue available=true |

**GetStudioAvailabilityUseCase** — `get-studio-availability.use-case.spec.ts`

| Escenario | Expectativa |
|---|---|
| 3.1 Con config | retorna StudioAvailability |
| 3.2 Sin config | retorna null, no lanza excepción |
| 3.3 Estudio no existe | lanza StudioNotFoundException |

### Integration tests

Los tests de integración siguen el patrón existente en el proyecto si existe. Si no existe aún un harness de integración, se establece el siguiente approach mínimo:

```
Framework: Jest + supertest + NestJS e2e (createNestApplication)
DB: PostgreSQL real (misma config que la app — CI levanta PG vía Docker Compose)
Fixtures: crear studio + membership + availability en beforeEach via repositorios
Teardown: limpiar tablas en afterEach
```

Escenarios de integración a cubrir (mapean a los de la spec):

| Escenario | Endpoint | Status esperado |
|---|---|---|
| 1.6 PUT happy path (founder) | PUT /studios/:id/availability | 200 + StudioAvailabilityData |
| 1.7 PUT sin ser founder | PUT /studios/:id/availability | 403 + code STUDIO_AVAILABILITY_NOT_FOUNDER |
| 2.7 GET blocks happy path | GET /studios/:id/availability/blocks?date= | 200 + blocks calculados |
| 2.8 GET blocks sin config | GET /studios/:id/availability/blocks?date= | 200 + blocks=[] + defaultBlockMin=null |
| 2.9 date param ausente | GET /studios/:id/availability/blocks | 400 + code STUDIO_AVAILABILITY_INVALID_DATE |
| 3.3 GET availability con config | GET /studios/:id/availability | 200 + data no null |
| 3.4 GET availability sin config | GET /studios/:id/availability | 200 + data=null |

---

## Open questions

1. **Timezone de `scheduledAt` vs `date` YYYY-MM-DD.** `findByStudioAndDate` filtra appointments por un día expresado en YYYY-MM-DD. La implementación propuesta usa un rango UTC `[date 00:00:00Z, date+1 00:00:00Z)`. Si el estudio opera en un timezone distinto a UTC, los horarios de apertura/cierre (HH:mm locales) y los appointments guardados en UTC pueden desalinearse. **Decisión diferida para be-apply:** la US v1 acepta UTC simple. Si el PO necesita soporte de timezone, se agrega `timezone` a `StudioAvailability` en una iteración posterior.

2. **`StudioContextGuard` en GET /availability y GET /blocks.** El guard actual (`StudioContextGuard`) verifica que el usuario tiene membresía activa en el estudio. ¿Debe aplicar a los 3 endpoints de availability, o solo al PUT? La spec requiere autenticación (JwtGuard) para los 3, pero no dice que el usuario deba ser miembro. Para consistencia con el resto del módulo se aplica `StudioContextGuard` a los 3. **Confirmar con el Tech Lead antes de be-apply si el GET debería ser accesible sin membresía (ej: para booking público futuro).**

3. **Algoritmo de solapamiento — minutos vs strings HH:mm.** El cálculo requiere comparar tiempos. La implementación convierte HH:mm a minutos desde medianoche (`parseInt(h) * 60 + parseInt(m)`) para comparación aritmética. Esto evita dependencias de librerías de fecha. **Sin bloqueante — confirmar approach en be-apply.**
