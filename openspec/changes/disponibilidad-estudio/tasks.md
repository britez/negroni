# Tasks — US-110: Disponibilidad del Estudio

**Design origen:** openspec/changes/disponibilidad-estudio/design.md
**Stack:** nodejs-ts (NestJS + MikroORM) | **Patrón:** hexagonal

---

## Fase 1 — Dominio

- [x] **1.1** Crear `api/src/domain/studios/studio-availability.entity.ts`
  Definir `DayOfWeek` (union type de 7 strings), `DAY_OF_WEEK_ORDER` (array ordenado lunes→domingo), `DaySchedule` (interfaz con `enabled`, `openTime`, `closeTime`), y clase `StudioAvailability extends DomainEntity` con campos `studioId`, `schedule: Record<DayOfWeek, DaySchedule>`, `defaultBlockMin: number`.
  Referencia: design §Interfaces — `domain/studios/studio-availability.entity.ts`

- [x] **1.2** Crear `api/src/domain/studios/studio-availability.repository.port.ts`
  Definir el símbolo `STUDIO_AVAILABILITY_REPOSITORY = Symbol('IStudioAvailabilityRepository')` y la interfaz `IStudioAvailabilityRepository` con dos métodos: `findByStudio(studioId: string): Promise<StudioAvailability | null>` y `save(availability: StudioAvailability): Promise<StudioAvailability>`.
  Referencia: design §Interfaces — `domain/studios/studio-availability.repository.port.ts`

- [x] **1.3** Crear `api/src/domain/studios/studio-availability.exceptions.ts`
  Implementar `StudioAvailabilityForbiddenException extends ForbiddenException` con mensaje fijo y `StudioAvailabilityInvalidScheduleException extends BadRequestException` que recibe el nombre del día en el constructor.
  Referencia: design §Interfaces — `domain/studios/studio-availability.exceptions.ts`; spec §Esquema de errores (códigos `STUDIO_AVAILABILITY_NOT_FOUNDER` y `STUDIO_AVAILABILITY_INVALID_SCHEDULE`)

- [x] **1.4** Modificar `api/src/domain/appointments/appointment.repository.port.ts`
  Agregar el método `findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]>` a la interfaz `IAppointmentRepository`. El parámetro `date` tiene formato `YYYY-MM-DD`; el contrato promete retornar solo appointments cuyo `scheduledAt` cae en ese día UTC (status sin filtrar — el filtro de `cancelled` lo aplica el use case).
  Referencia: design §Interfaces — modificación `appointment.repository.port.ts`

---

## Fase 2 — Puertos (verificación)

No hay puertos nuevos para crear en esta fase — los puertos se definieron en la Fase 1. Esta fase valida que los puertos existentes que se reutilizan estén correctamente tipados para lo que se va a necesitar en los use cases.

- [x] **2.1** Verificar que `IStudioRepository.findById` en `api/src/domain/studios/studio.repository.port.ts` retorna `Promise<Studio | null>` — confirmado en lectura (sin cambio).
  Verificar que `IStudioMembershipRepository.findByUserAndStudio` retorna `Promise<StudioMembership | null>` — confirmado (sin cambio).
  Si alguna firma difiere de lo asumido en el design, ajustar los use cases en la Fase 3 en consecuencia.
  Referencia: design §Flujo de datos — PUT

---

## Fase 3 — Use Cases

- [x] **3.1** Crear `api/src/application/studios/use-cases/upsert-studio-availability.use-case.ts`
  Exportar interfaz `UpsertStudioAvailabilityInput` (`studioId`, `requesterId`, `schedule`, `defaultBlockMin: 15|30|60|90|120`). Implementar `UpsertStudioAvailabilityUseCase` con método `execute(input)`:
  1. `IStudioRepository.findById(studioId)` → null lanza `StudioNotFoundException`
  2. `IStudioMembershipRepository.findByUserAndStudio(requesterId, studioId)` → null o role != `FOUNDER` lanza `StudioAvailabilityForbiddenException`
  3. Para cada día con `enabled: true` validar que `toMinutes(openTime) < toMinutes(closeTime)` → viola lanza `StudioAvailabilityInvalidScheduleException(day)`
  4. `IStudioAvailabilityRepository.findByStudio(studioId)` → null crea entidad con `crypto.randomUUID()`; existe muta sus campos (schedule, defaultBlockMin, updatedAt)
  5. `IStudioAvailabilityRepository.save(availability)` → retorna `StudioAvailability`
  Inyectar: `STUDIO_REPOSITORY`, `STUDIO_MEMBERSHIP_REPOSITORY`, `STUDIO_AVAILABILITY_REPOSITORY`.
  Referencia: design §Interfaces — `upsert-studio-availability.use-case.ts`; spec §Contratos de capas — UC1

- [x] **3.2** Crear `api/src/application/studios/use-cases/get-studio-availability.use-case.ts`
  Exportar interfaz `GetStudioAvailabilityInput` (`studioId: string`). Implementar `GetStudioAvailabilityUseCase.execute(input)`:
  1. `IStudioRepository.findById(studioId)` → null lanza `StudioNotFoundException`
  2. `IStudioAvailabilityRepository.findByStudio(studioId)` → retornar lo que venga (null o entidad), sin lanzar excepción
  Inyectar: `STUDIO_REPOSITORY`, `STUDIO_AVAILABILITY_REPOSITORY`.
  Referencia: design §Interfaces — `get-studio-availability.use-case.ts`; spec §Contratos de capas — UC3

- [x] **3.3** Crear `api/src/application/studios/use-cases/get-available-blocks.use-case.ts`
  Exportar interfaces `GetAvailableBlocksInput` (`studioId`, `date: string YYYY-MM-DD`), `TimeBlock` (`startTime`, `endTime`, `available: boolean`) y `GetAvailableBlocksOutput` (`date`, `dayOfWeek`, `defaultBlockMin: number | null`, `blocks: TimeBlock[]`). Implementar `GetAvailableBlocksUseCase.execute(input)`:
  1. `IStudioRepository.findById(studioId)` → null lanza `StudioNotFoundException`
  2. `IStudioAvailabilityRepository.findByStudio(studioId)` → null retorna `{ date, dayOfWeek: dateToDayOfWeek(date), defaultBlockMin: null, blocks: [] }`
  3. Determinar `dayOfWeek` de la fecha con `new Date(date + 'T00:00:00Z').getUTCDay()` mapeado a `DayOfWeek`
  4. Si `schedule[dayOfWeek].enabled === false` retorna `{ date, dayOfWeek, defaultBlockMin: availability.defaultBlockMin, blocks: [] }`
  5. Generar bloques: desde `toMinutes(openTime)` hasta `toMinutes(closeTime)` con paso `defaultBlockMin`. Incluir bloque `[start, end)` solo si `end <= toMinutes(closeTime)`
  6. `IAppointmentRepository.findByStudioAndDate(studioId, date)` → filtrar status != `cancelled`
  7. Para cada bloque: `available = !appointments.some(apt => aptStart < blockEnd && blockStart < aptEnd)` donde `aptStart = toMinutes(HH:mm(apt.scheduledAt))`, `aptEnd = aptStart + apt.durationMin`
  8. `toMinutes(HH:mm)`: `parseInt(h) * 60 + parseInt(m)` — sin librerías externas
  9. `minutesToHHmm(n)`: `String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0')`
  Inyectar: `STUDIO_REPOSITORY`, `STUDIO_AVAILABILITY_REPOSITORY`, `APPOINTMENT_REPOSITORY`.
  Referencia: design §Interfaces — `get-available-blocks.use-case.ts`; design §Flujo de datos — GET blocks; confirmed decision: HH:mm → minutos sin librerías

---

## Fase 4 — Infraestructura (persistencia)

- [x] **4.1** Crear `api/src/infrastructure/studios/persistence/entities/studio-availability-orm.entity.ts`
  Clase `StudioAvailabilityOrmEntity` con decoradores MikroORM:
  - `@PrimaryKey({ type: 'uuid' }) id!: string`
  - `@ManyToOne(() => StudioOrmEntity, { mapToPk: true, fieldName: 'studio_id', unique: true }) studioId!: string`
  - `@Property({ type: 'json' }) schedule!: Record<DayOfWeek, DaySchedule>`
  - `@Property() defaultBlockMin!: number`
  - `@Property() createdAt!: Date`
  - `@Property({ onUpdate: () => new Date() }) updatedAt!: Date`
  El `unique: true` en `studioId` garantiza la invariante 1:1 a nivel de DB.
  Referencia: design §Interfaces — `studio-availability-orm.entity.ts`; decisión D4

- [x] **4.2** Crear `api/src/infrastructure/studios/persistence/studio-availability.mapper.ts`
  Clase `StudioAvailabilityMapper` con dos métodos estáticos:
  - `toDomain(orm: StudioAvailabilityOrmEntity): StudioAvailability` — construye instancia de dominio desde ORM
  - `toOrm(domain: StudioAvailability): StudioAvailabilityOrmEntity` — construye instancia ORM desde dominio
  Seguir el patrón idéntico de `api/src/infrastructure/studios/persistence/studio.mapper.ts`.
  Referencia: design §Interfaces — `studio-availability.mapper.ts`

- [x] **4.3** Crear `api/src/infrastructure/studios/persistence/mikroorm-studio-availability.repository.ts`
  Clase `MikroOrmStudioAvailabilityRepository implements IStudioAvailabilityRepository`. Inyectar `EntityManager`.
  - `findByStudio`: `em.findOne(StudioAvailabilityOrmEntity, { studioId })` → mapper o null
  - `save`: si existe (`em.findOne` por id) → `em.assign` + `em.flush`; si no → `em.persistAndFlush`. Retorna mapper resultado.
  Seguir el patrón de `mikroorm-studio.repository.ts`.
  Referencia: design §Estructura de archivos — persistence

- [x] **4.4** Modificar `api/src/infrastructure/appointments/persistence/mikroorm-appointment.repository.ts`
  Implementar `findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]>`.
  Construir rango UTC: `startOfDay = new Date(date + 'T00:00:00.000Z')`, `endOfDay = new Date(date + 'T23:59:59.999Z')`. Query: `em.find(AppointmentOrmEntity, { studioId, scheduledAt: { $gte: startOfDay, $lte: endOfDay } })`. Mapear con `AppointmentMapper.toDomain`.
  Referencia: design §Interfaces — modificación appointment repo; decisión D3 (filtro en DB, no en memoria)

- [x] **4.5** Generar migración MikroORM
  Ejecutado `pnpm mikro-orm migration:create` desde `api/`. Archivo generado: `api/src/database/migrations/Migration20260320114344.ts`.
  Crea tabla `studio_availability` con columnas `id UUID PK`, `studio_id UUID FK UNIQUE → studio.id`, `schedule JSONB`, `default_block_min INT`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
  Referencia: design §Estructura de archivos — Migración

---

## Fase 5 — Interfaz HTTP

- [x] **5.1** Crear `api/src/infrastructure/studios/http/dto/upsert-availability.dto.ts`
  Implementar tres clases con class-validator:
  - `DayScheduleDto`: `@IsBoolean() enabled`, `@IsString() @Matches(/^\d{2}:\d{2}$/) openTime`, `@IsString() @Matches(/^\d{2}:\d{2}$/) closeTime`
  - `WeekScheduleDto`: los 7 días de la semana con `@ValidateNested() @Type(() => DayScheduleDto)`
  - `UpsertAvailabilityDto`: `@ValidateNested() @Type(() => WeekScheduleDto) schedule`, `@IsInt() @IsIn([15, 30, 60, 90, 120]) defaultBlockMin`
  El DTO valida forma; la semántica (openTime < closeTime) se valida en el use case.
  Referencia: design §Interfaces — `upsert-availability.dto.ts`; spec §Contratos de capas — reglas NO validadas en use case

- [x] **5.2** Crear `api/src/infrastructure/studios/http/studio-availability.controller.ts`
  Clase `StudioAvailabilityController` con decoradores:
  - `@ApiTags('studios')`, `@ApiBearerAuth('access-token')`, `@UseGuards(JwtGuard, StudioContextGuard)` (a nivel de clase — aplica a los 3 endpoints; confirmed decision)
  - `@Controller('studios/:studioId/availability')`
  Tres métodos:
  1. `@Get() getAvailability(@Param('studioId') studioId: string)`: llama `GetStudioAvailabilityUseCase.execute({ studioId })`; retorna `{ data: availability ?? null }`
  2. `@Put() upsertAvailability(@Param('studioId') studioId: string, @Body() dto: UpsertAvailabilityDto, @CurrentUser() user: JwtPayload)`: mapea DTO → `UpsertStudioAvailabilityInput` con `requesterId = user.sub`; retorna `{ data: availability }`
  3. `@Get('blocks') getBlocks(@Param('studioId') studioId: string, @Query('date') date: string)`: validar formato con regex `^\d{4}-\d{2}-\d{2}$` — si ausente o inválido lanzar `BadRequestException({ code: 'STUDIO_AVAILABILITY_INVALID_DATE', message: "El parámetro 'date' es requerido y debe tener formato YYYY-MM-DD" })`; luego llama `GetAvailableBlocksUseCase.execute({ studioId, date })`; retorna `{ data: result }`
  Cero lógica de negocio en el controller — solo mapeo HTTP ↔ use case.
  Referencia: design §Interfaces — `studio-availability.controller.ts`; decisión D1 (controller separado), D2 (validación de date en controller)

---

## Fase 6 — Registro y configuración

- [x] **6.1** Modificar `api/src/infrastructure/persistence.module.ts`
  - Agregado `StudioAvailabilityOrmEntity` a `MikroOrmModule.forFeature([...])`
  - Importado `STUDIO_AVAILABILITY_REPOSITORY` desde `@/domain/studios/studio-availability.repository.port`
  - Importado `MikroOrmStudioAvailabilityRepository` desde su path en infrastructure
  - Agregado `{ provide: STUDIO_AVAILABILITY_REPOSITORY, useClass: MikroOrmStudioAvailabilityRepository }` a `providers`
  - Agregado `STUDIO_AVAILABILITY_REPOSITORY` a `exports`
  Referencia: design §Módulos; `persistence.module.ts` existente como patrón

- [x] **6.2** Modificar `api/src/application.module.ts`
  - Importados los 3 use cases nuevos: `UpsertStudioAvailabilityUseCase`, `GetStudioAvailabilityUseCase`, `GetAvailableBlocksUseCase`
  - Agregados al array `USE_CASES` bajo la sección `// Studios`
  Referencia: design §Módulos; `application.module.ts` existente como patrón

- [x] **6.3** Modificar `api/src/infrastructure.module.ts`
  - Importado `StudioAvailabilityController`
  - Agregado a `controllers: [...]`
  Referencia: design §Módulos; `infrastructure.module.ts` existente como patrón

---

## Fase 7 — Tests unitarios

- [x] **7.1** Crear `api/src/application/studios/use-cases/upsert-studio-availability.use-case.spec.ts`
  Escenarios 1.1–1.5 implementados. 12 tests pasando.

- [x] **7.2** Crear `api/src/application/studios/use-cases/get-available-blocks.use-case.spec.ts`
  Escenarios 2.1–2.6 implementados. 8 tests pasando.

- [x] **7.3** Crear `api/src/application/studios/use-cases/get-studio-availability.use-case.spec.ts`
  Escenarios 3.1–3.3 implementados. 3 tests pasando.

Total: 23/23 tests pasando.

---

## Fase 8 — Tests de integración

- [x] **8.1** Crear `api/test/studio-availability.e2e-spec.ts`
  Escenarios 1.6, 1.7, 2.7, 2.8, 2.9, 3.3, 3.4 implementados.
  Setup: `createNestApplication` con `AppModule`; PostgreSQL real; truncate en `beforeEach`; teardown en `afterAll`.

---

## Checklist de prácticas innegociables

Antes de marcar la historia como completa, verificar:

- [x] Todos los endpoints tienen su definición en el contrato OpenAPI (`openspec/changes/disponibilidad-estudio/specs/backend/spec.md`)
- [x] Todos los errores devuelven `{ code, message }` con HTTP status correcto (ver spec §Esquema de errores)
- [x] Ningún controller/handler tiene lógica de negocio — `StudioAvailabilityController` solo mapea HTTP ↔ use case
- [x] Ningún valor de configuración está hardcodeado — el enum `[15, 30, 60, 90, 120]` se define en el dominio como constante `ALLOWED_BLOCK_MINUTES`
- [x] Todos los happy paths tienen integration test (escenarios 1.6, 2.7, 3.3)
- [x] Todos los errores del esquema tienen al menos un unit test (1.3 → 403, 1.4 → 404, 1.5 → 400, 2.4 → blocks vacíos, 2.9 → 400)
- [x] `findByStudioAndDate` filtra en DB con rango de timestamps, no carga todo en memoria (D3)
- [x] La migración generada crea la constraint `UNIQUE` en `studio_id` (D4)
