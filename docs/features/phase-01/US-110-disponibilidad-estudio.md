# US-110 — Disponibilidad del Estudio

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend
> **Estimación:** 8 puntos (BE: 5 · FE: 3)
> **Prioridad:** 🟠 Alta
> **Depende de:** US-101 (auth), US-103 (AppLayout — sección de configuración del estudio)
> **Habilita:** US-109 (Agenda y Turnos valida contra esta disponibilidad)

---

## Historia

**Como** founder del estudio,
**quiero** configurar los días de la semana y los horarios de atención del estudio,
**para** que el sistema calcule correctamente los bloques disponibles y no permita agendar turnos fuera del horario configurado.

---

## Contexto de Producto

> Esta US implementa la "disponibilidad global del estudio" — el horario base que rige todos los appointments. Es la configuración de negocio más importante del setup inicial: sin ella, el sistema no puede validar si un horario es válido.
>
> **Decisiones del PO confirmadas:**
> - Disponibilidad horaria global del estudio (no por artista individual) para el MVP.
> - Sin cara al cliente — no hay portal externo ni booking público.
> - La duración por defecto del bloque de turno es configurable por el Founder (R-APT-08).
>
> Open Question OQ-09 (¿duración por defecto configurable o fija?): **resuelta como configurable**, con fallback de 60 minutos si no se configura.

---

## Criterios de Aceptación

1. El founder puede configurar qué días de la semana atiende el estudio (ej: lunes a viernes, lunes y miércoles).
2. El founder puede configurar una franja horaria de apertura/cierre para cada día habilitado (ej: 10:00–20:00).
3. El founder puede configurar la duración por defecto de un bloque de turno (15, 30, 60, 90, 120 min).
4. El sistema expone un endpoint que retorna los bloques de tiempo disponibles para un día dado.
5. Los bloques disponibles se calculan restando los appointments ya agendados a los bloques del horario configurado.
6. El sistema considera la duración del appointment para determinar disponibilidad (sin solapamientos).
7. Si no hay configuración guardada, el endpoint de bloques devuelve lista vacía (no error).
8. La configuración puede actualizarse sin perder los appointments ya agendados.

---

## Tareas — Backend

### Nueva entidad de dominio

- [ ] Crear `domain/studios/studio-availability.entity.ts`:
  ```ts
  export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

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
      public defaultBlockMin: number,   // duración por defecto del turno
      createdAt: Date,
      updatedAt: Date,
    ) {
      super(id, createdAt, updatedAt);
    }
  }
  ```

- [ ] Crear `domain/studios/studio-availability.repository.port.ts`:
  ```ts
  export const STUDIO_AVAILABILITY_REPOSITORY = Symbol('IStudioAvailabilityRepository');

  export interface IStudioAvailabilityRepository {
    findByStudio(studioId: string): Promise<StudioAvailability | null>;
    save(availability: StudioAvailability): Promise<StudioAvailability>;
  }
  ```

### Entidad ORM y migración

- [ ] Crear `infrastructure/studios/persistence/entities/studio-availability-orm.entity.ts`:
  ```ts
  @Entity({ tableName: 'studio_availability' })
  export class StudioAvailabilityOrmEntity {
    @PrimaryKey({ type: 'uuid' }) id!: string;
    @Property() studioId!: string;
    @Property({ type: 'json' }) schedule!: Record<string, DaySchedule>;
    @Property() defaultBlockMin: number = 60;
    @Property() createdAt!: Date;
    @Property({ onUpdate: () => new Date() }) updatedAt!: Date;
  }
  ```
- [ ] Registrar en `PersistenceModule.forFeature([..., StudioAvailabilityOrmEntity])`
- [ ] Generar migración: `pnpm mikro-orm migration:create`

### Use Cases

- [ ] `UpsertStudioAvailabilityUseCase`:
  - Input: `{ studioId: string; schedule: Record<DayOfWeek, DaySchedule>; defaultBlockMin: number; requesterId: string }`
  - Validar que `requesterId` es founder del estudio → 403 si no
  - Upsert: si existe configuración → actualizar; si no → crear
  - Devolver la configuración guardada

- [ ] `GetAvailableBlocksUseCase`:
  - Input: `{ studioId: string; date: string }` (date en formato `YYYY-MM-DD`)
  - Recuperar `StudioAvailability` para el estudio — si no existe → retornar `[]`
  - Determinar el `DayOfWeek` de la fecha dada
  - Si el día no está habilitado → retornar `[]`
  - Generar todos los bloques del día: desde `openTime` hasta `closeTime` con paso `defaultBlockMin`
  - Para cada bloque: consultar si hay un appointment que lo ocupe (considerando `durationMin` del appointment)
  - Retornar bloques libres: `[{ startTime: "10:00", endTime: "11:00", available: true }]`

### Controlador

- [ ] Agregar endpoints en `StudiosController` (o crear `StudioAvailabilityController`):
  ```ts
  @Put('studios/:studioId/availability')
  @UseGuards(JwtGuard, StudioContextGuard)
  upsertAvailability(
    @Param('studioId') studioId: string,
    @Body() dto: UpsertAvailabilityDto,
    @CurrentUser() user: JwtPayload,
  ) { ... }

  @Get('studios/:studioId/availability/blocks')
  @UseGuards(JwtGuard, StudioContextGuard)
  getAvailableBlocks(
    @Param('studioId') studioId: string,
    @Query('date') date: string,
  ) { ... }
  ```

### Módulos

- [ ] Registrar `UpsertStudioAvailabilityUseCase` y `GetAvailableBlocksUseCase` en `ApplicationModule`
- [ ] Registrar `{ provide: STUDIO_AVAILABILITY_REPOSITORY, useClass: MikroOrmStudioAvailabilityRepository }` en `PersistenceModule`
- [ ] Registrar controller en `InfrastructureModule`

### Testing

- [ ] `UpsertStudioAvailabilityUseCase`:
  - ✅ Crear configuración nueva → persiste correctamente
  - ✅ Actualizar configuración existente → upsert (no duplica)
  - ✅ Artista sin rol founder → `ForbiddenException`
- [ ] `GetAvailableBlocksUseCase`:
  - ✅ Día habilitado sin appointments → todos los bloques disponibles
  - ✅ Día habilitado con appointment de 120 min → bloques solapados marcados como ocupados
  - ✅ Día no habilitado → lista vacía
  - ✅ Sin configuración → lista vacía (no error)
  - ✅ Bloque al límite de cierre → no se incluye si no cabe completo

---

## Contrato de API

```
PUT /api/v1/studios/:studioId/availability
Authorization: Bearer <accessToken>

Body:
{
  "defaultBlockMin": 90,
  "schedule": {
    "monday":    { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
    "tuesday":   { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
    "wednesday": { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
    "thursday":  { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
    "friday":    { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
    "saturday":  { "enabled": false, "openTime": "10:00", "closeTime": "14:00" },
    "sunday":    { "enabled": false, "openTime": "10:00", "closeTime": "14:00" }
  }
}

→ 200 OK
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "defaultBlockMin": 90,
    "schedule": { ... },
    "updatedAt": "2026-04-01T10:00:00.000Z"
  }
}
```

```
GET /api/v1/studios/:studioId/availability/blocks?date=2026-04-15
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": {
    "date": "2026-04-15",
    "dayOfWeek": "wednesday",
    "defaultBlockMin": 90,
    "blocks": [
      { "startTime": "10:00", "endTime": "11:30", "available": true },
      { "startTime": "11:30", "endTime": "13:00", "available": false },
      { "startTime": "13:00", "endTime": "14:30", "available": true },
      ...
    ]
  }
}
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/studio/
├── components/
│   ├── availability-day-row.tsx      ← fila por día con toggle + timepickers
│   └── availability-form.tsx         ← formulario completo de disponibilidad
├── hooks/
│   ├── use-studio-availability.ts    ← useQuery: GET configuración actual
│   └── use-upsert-availability.ts    ← useMutation: PUT
└── schemas.ts                        ← Zod: availabilitySchema
```

### Tipos

- [ ] Crear `site/src/types/studio.ts` (o extender el existente):
  ```ts
  export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

  export interface DaySchedule {
    enabled: boolean;
    openTime: string;
    closeTime: string;
  }

  export interface StudioAvailability {
    id: string;
    studioId: string;
    defaultBlockMin: number;
    schedule: Record<DayOfWeek, DaySchedule>;
    updatedAt: string;
  }
  ```

### Hooks

- [ ] `use-studio-availability.ts`:
  - `useQuery({ queryKey: ['studio-availability', studioId], ... })`
  - `GET /studios/:studioId/availability`

- [ ] `use-upsert-availability.ts`:
  - `useMutation` → PUT `/studios/:studioId/availability`
  - `onSuccess`: invalidar query + toast "Disponibilidad guardada"

### Componentes

- [ ] `availability-day-row.tsx`:
  - Props: `{ day: DayOfWeek; label: string; value: DaySchedule; onChange: (v: DaySchedule) => void }`
  - Toggle on/off + inputs de hora apertura/cierre (deshabilitados si `enabled: false`)

- [ ] `availability-form.tsx`:
  - React Hook Form con las 7 filas de días
  - Select de `defaultBlockMin` (opciones: 15, 30, 60, 90, 120 min)
  - Botón "Guardar disponibilidad"
  - Mensaje informativo: "Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican."

### Página y ruta

- [ ] Integrar `AvailabilityForm` en la página de configuración del estudio
  - Puede ser una sección dentro de `/configuracion` o una ruta `/agenda/disponibilidad`
  - Decisión: incluir como sección en `/configuracion` en Fase 1 (más simple)
- [ ] Actualizar `utils/nav-items.ts` si se agrega ruta de configuración

---

## Notas técnicas

- `openTime` y `closeTime` se almacenan como strings `HH:mm` en la DB — simplicidad sobre precisión de timezone en v1.
- El cálculo de bloques disponibles ocurre en el use case (dominio), no en el frontend — el frontend solo consume el resultado del endpoint.
- La validación de colisiones en `CreateAppointmentUseCase` (US-109) inyecta `STUDIO_AVAILABILITY_REPOSITORY` directamente — no hay que duplicar lógica.
- Si el `defaultBlockMin` cambia, los turnos ya agendados conservan su `durationMin` original.

---

## Definición de Terminado (DoD)

- [ ] `PUT /studios/:studioId/availability` persiste la configuración (crea o actualiza)
- [ ] `GET /studios/:studioId/availability/blocks?date=` retorna los bloques correctos considerando appointments existentes
- [ ] El endpoint de bloques retorna `[]` si no hay configuración (sin error)
- [ ] `UpsertStudioAvailabilityUseCase` rechaza con 403 si el requester no es founder
- [ ] Tests unitarios de ambos use cases pasan en CI
- [ ] `AvailabilityForm` se puede completar y guardar desde el navegador
- [ ] Los cambios en disponibilidad no alteran los appointments ya existentes
