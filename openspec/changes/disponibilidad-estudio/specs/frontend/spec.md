# FE Spec — US-110: Disponibilidad del Estudio

**Historia origen:** US-110
**Criterios de aceptación cubiertos:** CA-1, CA-2, CA-3, CA-8 (4 de 8 — resto son scope BE)
**Backend verificado:** Aprobado por orquestador — 2026-03-21

---

## Tipos de la API

Origen: contratos OpenAPI provistos por el orquestador para US-110.
Destino: `site/src/types/studio.ts` (archivo nuevo).

```typescript
// Origen: PUT/GET /api/v1/studios/:studioId/availability

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export interface DaySchedule {
  enabled: boolean
  openTime: string    // "HH:mm" — ej: "10:00"
  closeTime: string   // "HH:mm" — ej: "20:00"
}

export interface StudioAvailability {
  id: string
  studioId: string
  defaultBlockMin: 15 | 30 | 60 | 90 | 120  // union type numérico — no un number libre
  schedule: Record<DayOfWeek, DaySchedule>
  updatedAt: string                           // ISO 8601
}

// Request body para PUT /api/v1/studios/:studioId/availability
// El backend espera el objeto completo: todos los 7 días siempre presentes
export interface UpsertAvailabilityRequest {
  defaultBlockMin: 15 | 30 | 60 | 90 | 120
  schedule: Record<DayOfWeek, DaySchedule>
}

// Origen: GET /api/v1/studios/:studioId/availability/blocks?date=YYYY-MM-DD
export interface TimeBlock {
  startTime: string   // "HH:mm"
  endTime: string     // "HH:mm"
  available: boolean
}

export interface AvailabilityBlocksResponse {
  date: string        // "YYYY-MM-DD"
  dayOfWeek: DayOfWeek
  defaultBlockMin: number
  blocks: TimeBlock[]
}
```

> Nota: en el US-110 el tipo BE de `defaultBlockMin` en `StudioAvailability` es `number` genérico,
> pero el contrato de dominio provisto por el orquestador lo restringe a `15 | 30 | 60 | 90 | 120`.
> Se usa el union type del contrato del orquestador — es más restrictivo y type-safe.

---

## Schema de validación

Librería: Zod v4.
Destino: `site/src/features/studio/schemas.ts` (archivo nuevo).
Mensajes de error: del UX Writing del US-110.

```typescript
import { z } from 'zod'

// ─── Constantes ───────────────────────────────────────────────────────────────

export const DAYS_OF_WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const

export const BLOCK_DURATIONS = [15, 30, 60, 90, 120] as const

export const DAY_LABELS: Record<string, string> = {
  monday:    'Lunes',
  tuesday:   'Martes',
  wednesday: 'Miércoles',
  thursday:  'Jueves',
  friday:    'Viernes',
  saturday:  'Sábado',
  sunday:    'Domingo',
}

export const BLOCK_DURATION_LABELS: Record<number, string> = {
  15:  '15 min',
  30:  '30 min',
  60:  '1 hora',
  90:  '1 hora 30 min',
  120: '2 horas',
}

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

const dayScheduleSchema = z.object({
  enabled:   z.boolean(),
  openTime:  z.string().regex(timePattern, 'Formato de hora inválido (HH:mm)'),
  closeTime: z.string().regex(timePattern, 'Formato de hora inválido (HH:mm)'),
}).refine(
  (data) => !data.enabled || data.openTime < data.closeTime,
  {
    message: 'El horario de cierre debe ser posterior al de apertura',
    path: ['closeTime'],
  }
)

// ─── Schema principal ─────────────────────────────────────────────────────────

// availabilitySchema — cubre el formulario AvailabilityForm
// Notas:
//   - Los 7 días son siempre requeridos (PUT envía el Record completo)
//   - La validación de openTime/closeTime solo aplica si enabled:true
//   - defaultBlockMin usa z.union sobre literales numéricos (no z.number())

export const availabilitySchema = z.object({
  defaultBlockMin: z.union([
    z.literal(15),
    z.literal(30),
    z.literal(60),
    z.literal(90),
    z.literal(120),
  ]),
  schedule: z.object({
    monday:    dayScheduleSchema,
    tuesday:   dayScheduleSchema,
    wednesday: dayScheduleSchema,
    thursday:  dayScheduleSchema,
    friday:    dayScheduleSchema,
    saturday:  dayScheduleSchema,
    sunday:    dayScheduleSchema,
  }),
})

export type AvailabilityFormValues = z.infer<typeof availabilitySchema>
```

> Decisión: `dayScheduleSchema` incluye refine de `openTime < closeTime` solo cuando `enabled: true`.
> La comparación de strings "HH:mm" funciona lexicográficamente para rangos del mismo día — válido para v1 sin timezone.

---

## Contratos de componentes

### AvailabilityDayRow

Componente de presentación pura. Renderiza una fila por día: toggle enable/disable + inputs de hora.
No hace fetch. Recibe los datos ya resueltos y dispara callbacks al padre.

Criterio de aceptación: CA-1 (días de la semana), CA-2 (franja horaria).

```typescript
// Contrato: AvailabilityDayRow
// Criterios de aceptación: CA-1, CA-2

interface AvailabilityDayRowProps {
  // Identificación del día
  day: DayOfWeek
  label: string                      // "Lunes", "Martes", etc. — viene del padre vía DAY_LABELS

  // Valor actual del día (controlado por el form)
  value: DaySchedule

  // Callback cuando cambia cualquier campo del día
  onChange: (day: DayOfWeek, value: DaySchedule) => void

  // Estado del formulario
  disabled?: boolean                 // true mientras submitting
}
```

**Estados internos del componente:**
- `value.enabled === false` → inputs de hora deshabilitados (opacity-50, no editables)
- `value.enabled === true`  → inputs de hora activos y editables
- `disabled === true`       → toda la fila deshabilitada (durante submit)

---

### AvailabilityForm

Componente de formulario. Contiene React Hook Form. Recibe los datos iniciales ya cargados
(los fetchea el componente padre / página, no este componente).

Criterios de aceptación: CA-1, CA-2, CA-3, CA-8.

```typescript
// Contrato: AvailabilityForm
// Criterios de aceptación: CA-1, CA-2, CA-3, CA-8

interface AvailabilityFormProps {
  // Valores iniciales — provenientes de useStudioAvailability (ya resuelto)
  // null cuando no hay configuración previa (primer setup)
  initialValues: StudioAvailability | null

  // Estado del submit externo (viene de useUpsertAvailability)
  isSubmitting: boolean

  // Callback al submit válido — el padre ejecuta la mutation
  onSubmit: (values: UpsertAvailabilityRequest) => void
}
```

**Responsabilidades internas del componente:**
- Inicializa React Hook Form con `defaultValues` derivados de `initialValues`
- Si `initialValues === null`, usa defaults: todos los días con `enabled: false`, `openTime: '10:00'`, `closeTime: '20:00'`, `defaultBlockMin: 60`
- Renderiza 7 instancias de `AvailabilityDayRow`
- Renderiza el select de `defaultBlockMin`
- Renderiza el mensaje informativo (CA-8)
- Renderiza el botón "Guardar disponibilidad"
- Transforma `AvailabilityFormValues` a `UpsertAvailabilityRequest` antes de llamar `onSubmit`

---

### ConfiguracionPage

Página nueva. Gestiona la carga de datos y el estado de submit.
Orquesta `useStudioAvailability` + `useUpsertAvailability` + `AvailabilityForm`.

```typescript
// Contrato: ConfiguracionPage
// Página sin props externas — obtiene studioId de useAuth()
// Ruta: /configuracion

interface ConfiguracionPageProps {
  // Sin props — es una página raíz de ruta
}
```

**Responsabilidades:**
- Obtiene `studioId` de `useAuth().user?.studioId`
- Invoca `useStudioAvailability(studioId)` para cargar la configuración existente
- Invoca `useUpsertAvailability(studioId)` para exponer la mutation
- Muestra skeleton/spinner mientras loading
- Muestra mensaje de error si falla el GET inicial
- Pasa `initialValues`, `isSubmitting`, `onSubmit` a `AvailabilityForm`

---

## Estados de UI

### ConfiguracionPage

```
loading     → muestra skeleton de la sección de disponibilidad
error       → muestra mensaje de error de carga (texto: "No se pudo cargar la configuración")
populated   → muestra AvailabilityForm con los datos cargados
empty       → igual que populated pero con initialValues null (primer setup — form con defaults)
```

### AvailabilityForm

```
idle        → formulario en estado inicial, botón "Guardar disponibilidad" activo
dirty       → usuario modificó algún campo, botón activo
submitting  → botón deshabilitado + spinner, filas deshabilitadas
success     → toast "Disponibilidad guardada" + form vuelve a idle con valores guardados
error       → campos con error marcados + mensaje bajo el campo (del UX Writing)
```

### AvailabilityDayRow

```
disabled    → toggle off, inputs de hora con opacity-50, no interactivos
enabled     → toggle on, inputs de hora activos y editables
row-locked  → toda la fila bloqueada (prop disabled=true, durante submit del form)
```

---

## Hooks de datos

### useStudioAvailability

```
Hook: useStudioAvailability

Tipo: query
Endpoint: GET /api/v1/studios/:studioId/availability
Query key: ['studio-availability', studioId]

Input:
  studioId: string | null | undefined

Output:
  StudioAvailability | undefined

Configuración:
  enabled: Boolean(studioId)   — no ejecuta si studioId es null/undefined
  staleTime: 0                 — revalida en cada mount (config operativa, debe estar fresca)

Estados:
  isLoading  → primera carga, datos aún no disponibles
  isError    → error de red o 4xx/5xx del servidor
  isSuccess  → datos disponibles en `data`

Nota: si el backend devuelve 404 (sin configuración previa), el hook debe
tratarlo como `data: null` en lugar de propagar el error.
[CONFIRMAR contra backend: ¿el GET retorna 404 o 200 con null/empty si no hay config?]
```

---

### useUpsertAvailability

```
Hook: useUpsertAvailability

Tipo: mutation
Endpoint: PUT /api/v1/studios/:studioId/availability

Input:
  studioId: string
  dto: UpsertAvailabilityRequest

Output:
  StudioAvailability

onSuccess:
  - invalidar query key ['studio-availability', studioId]
  - mostrar toast "Disponibilidad guardada"

onError:
  - mostrar toast de error genérico
  - no hay campos específicos de error del servidor para mostrar inline
    (la validación del schema cubre los casos del cliente)

Nota: la mutation recibe studioId en el factory del hook (patrón existente
en use-create-client.ts), no como parte del dto.
```

---

## UX Writing — referencia completa

| Elemento | Texto |
|---|---|
| Botón submit | "Guardar disponibilidad" |
| Toast success | "Disponibilidad guardada" |
| Mensaje informativo (CA-8) | "Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican." |
| Label día lunes | "Lunes" |
| Label día martes | "Martes" |
| Label día miércoles | "Miércoles" |
| Label día jueves | "Jueves" |
| Label día viernes | "Viernes" |
| Label día sábado | "Sábado" |
| Label día domingo | "Domingo" |
| Select opción 15 min | "15 min" |
| Select opción 30 min | "30 min" |
| Select opción 60 min | "1 hora" |
| Select opción 90 min | "1 hora 30 min" |
| Select opción 120 min | "2 horas" |
| Placeholder hora apertura | "10:00" |
| Placeholder hora cierre | "20:00" |
| Error hora inválida | "Formato de hora inválido (HH:mm)" |
| Error cierre antes apertura | "El horario de cierre debe ser posterior al de apertura" |
| Error carga inicial | "No se pudo cargar la configuración" |

---

*fe-spec v1.0 · negroni · US-110 · 2026-03-21*
