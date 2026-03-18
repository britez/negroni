# US-109 — Agenda y Turnos

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend · UX Writing
> **Estimación:** 10 puntos (BE: 5 · FE: 4 · UX: 1)
> **Prioridad:** 🔴 Crítica
> **Depende de:** US-105/106 (artistas con membresía activa), US-107 (clientes en la DB), US-110 (disponibilidad del estudio configurada para validar horarios)
> **Habilita:** US-111 (los pagos se registran sobre un appointment existente)

---

## Historia

**Como** founder o artista del estudio,
**quiero** crear y gestionar turnos (appointments) asignando artista, cliente, fecha, hora y duración,
**para** tener una agenda centralizada del estudio y seguir el ciclo de vida de cada sesión.

---

## Contexto de Producto

> El turno (`Appointment`) es la unidad operativa del día a día. Representa una sesión de tatuaje concreta con fecha y hora definidas. A diferencia del `TattooWork` (que puede existir sin fecha), un `Appointment` siempre tiene `scheduledAt` y `durationMin`.
>
> Relación con TattooWork: un trabajo puede tener múltiples sesiones (appointments). En Fase 1 se implementa el appointment como entidad independiente — la vinculación formal `TattooWork 1:N Appointment` se completa en Fase 2.
>
> La infraestructura de dominio (`Appointment` entity, use cases, controller) ya existe en el código. Esta US cubre el hardening, la validación contra disponibilidad del estudio (US-110) y la UI completa.

---

## Criterios de Aceptación

1. Founder y artistas pueden crear un appointment con artista, cliente, fecha/hora, duración, seña y monto total.
2. El sistema rechaza crear un appointment fuera de los bloques de disponibilidad del estudio (requiere US-110 configurada).
3. Si US-110 no está configurada, el sistema permite crear el appointment sin restricción horaria (graceful degradation).
4. El appointment se crea con `status: 'pending'` por defecto.
5. El founder puede ver todos los appointments del estudio; el artista solo los suyos.
6. El status del appointment puede transicionarse: `pending → confirmed → in_progress → completed / cancelled`.
7. La agenda muestra los turnos del día actual por defecto con navegación entre días.
8. Cada appointment en la vista muestra: nombre del cliente, artista asignado, horario, duración y estado actual.

---

## Tareas — Backend

### Contexto: infraestructura existente

La entidad `Appointment`, el repository port, los use cases y el controller ya existen en el código. Esta US agrega:
- Validación de disponibilidad del estudio al crear un appointment
- Filtrado por rol (artista vs founder) en `FindAppointmentsByStudio`
- Tests de integración completos

### Actualizar `CreateAppointmentUseCase`

- [ ] Inyectar `STUDIO_AVAILABILITY_REPOSITORY` (creado en US-110)
- [ ] Antes de persistir, consultar disponibilidad del estudio para `scheduledAt.date`:
  - Si no hay configuración → permitir (graceful degradation, loguear warning)
  - Si hay configuración → validar que el bloque `[scheduledAt, scheduledAt + durationMin]` no colisione con appointments existentes ni esté fuera del horario configurado
  - Si hay colisión → lanzar `AppointmentConflictException` (409)
  - Si está fuera de horario → lanzar `AppointmentOutsideAvailabilityException` (422)

```ts
// domain/appointments/appointment.exceptions.ts
export class AppointmentConflictException extends ConflictException {
  constructor() {
    super({ error: 'APPOINTMENT_CONFLICT', message: 'Ya existe un turno en ese bloque horario.' });
  }
}

export class AppointmentOutsideAvailabilityException extends UnprocessableEntityException {
  constructor() {
    super({ error: 'OUTSIDE_AVAILABILITY', message: 'El horario elegido está fuera de la disponibilidad configurada del estudio.' });
  }
}
```

### Actualizar `FindAppointmentsByStudioUseCase`

- [ ] Input: `{ studioId: string; requesterId: string }` (agregar `requesterId`)
- [ ] Inyectar `STUDIO_MEMBERSHIP_REPOSITORY` para resolver el rol
- [ ] Si `role === ARTIST` → filtrar solo appointments donde `artistId === requesterId`
- [ ] Si `role === FOUNDER` → devolver todos los del studio
- [ ] Ordenar por `scheduledAt ASC`

### Actualizar `AppointmentsController`

- [ ] En `findAll()`: pasar `requesterId: user.sub` al use case
- [ ] En `create()`: pasar `studioId` al use case (ya está en el param)
- [ ] Agregar endpoint `GET /appointments?date=YYYY-MM-DD` para filtrar por día (opcional v1, útil para la UI)

### Testing

- [ ] `CreateAppointmentUseCase`:
  - ✅ Appointment válido dentro de disponibilidad → creado con `status: 'pending'`
  - ✅ Appointment con colisión de horario → `AppointmentConflictException`
  - ✅ Appointment fuera de horario configurado → `AppointmentOutsideAvailabilityException`
  - ✅ Sin configuración de disponibilidad → se crea sin error (graceful degradation)
  - ✅ `artistId` no activo en el estudio → `ArtistProfileNotFoundException`
  - ✅ `clientId` de otro estudio → `ClientNotFoundException`
- [ ] `FindAppointmentsByStudioUseCase`:
  - ✅ Founder ve todos los appointments del estudio
  - ✅ Artista solo ve sus propios appointments
  - ✅ Membresía no encontrada → `ForbiddenException`
- [ ] `TransitionAppointmentStatusUseCase`:
  - ✅ Transición válida → status actualizado
  - ✅ Transición inválida (ej: `completed → pending`) → `BadRequestException`

---

## Contrato de API

```
POST /api/v1/studios/:studioId/appointments
Authorization: Bearer <accessToken>

Body:
{
  "artistId": "uuid-del-artista",
  "clientId": "uuid-del-cliente",
  "scheduledAt": "2026-04-15T14:00:00.000Z",
  "durationMin": 120,
  "depositAmount": 5000,    // opcional — seña
  "totalAmount": 25000,     // opcional — presupuesto total
  "notes": "Traer referencia del diseño"  // opcional
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "artistId": "uuid",
    "clientId": "uuid",
    "scheduledAt": "2026-04-15T14:00:00.000Z",
    "durationMin": 120,
    "status": "pending",
    "depositAmount": 5000,
    "totalAmount": 25000,
    "notes": "Traer referencia del diseño",
    "createdAt": "2026-04-01T10:00:00.000Z"
  }
}

→ 409 Conflict
{ "error": "APPOINTMENT_CONFLICT", "message": "Ya existe un turno en ese bloque horario." }

→ 422 Unprocessable Entity
{ "error": "OUTSIDE_AVAILABILITY", "message": "El horario elegido está fuera de la disponibilidad configurada del estudio." }
```

```
GET /api/v1/studios/:studioId/appointments
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": [
    {
      "id": "uuid",
      "artistId": "uuid",
      "clientId": "uuid",
      "scheduledAt": "2026-04-15T14:00:00.000Z",
      "durationMin": 120,
      "status": "pending",
      "depositAmount": 5000,
      "totalAmount": 25000,
      "createdAt": "2026-04-01T10:00:00.000Z"
    }
  ]
}
```

```
PATCH /api/v1/studios/:studioId/appointments/:id/status
Authorization: Bearer <accessToken>

Body: { "status": "confirmed" }

→ 200 OK  { "data": { ...appointment con status actualizado } }
→ 400 Bad Request  { "error": "INVALID_TRANSITION", "message": "..." }
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/appointments/
├── components/
│   ├── appointment-card.tsx           ← card de turno en el listado diario
│   ├── appointment-form.tsx           ← formulario crear turno (modal)
│   ├── appointment-status-badge.tsx   ← badge de estado (ya existe en dashboard — migrar aquí)
│   ├── appointments-empty-state.tsx   ← estado vacío
│   └── day-navigator.tsx             ← navegador de días (prev/next/hoy)
├── hooks/
│   ├── use-appointments.ts           ← useQuery: GET /appointments
│   ├── use-create-appointment.ts     ← useMutation: POST
│   └── use-transition-appointment.ts ← useMutation: PATCH /status
└── schemas.ts                        ← Zod: createAppointmentSchema
```

### Tipos

- [ ] Crear `site/src/types/appointment.ts`:
  ```ts
  export type AppointmentStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

  export interface Appointment {
    id: string;
    studioId: string;
    artistId: string;
    clientId: string;
    scheduledAt: string;
    durationMin: number;
    status: AppointmentStatus;
    depositAmount: number | undefined;
    totalAmount: number | undefined;
    notes: string | undefined;
    createdAt: string;
  }
  ```

### Schema de validación

- [ ] `features/appointments/schemas.ts`:
  ```ts
  export const createAppointmentSchema = z.object({
    artistId: z.string().uuid('Seleccioná un artista'),
    clientId: z.string().uuid('Seleccioná un cliente'),
    scheduledAt: z.string().min(1, 'Seleccioná fecha y hora'),
    durationMin: z.number().int().min(15, 'Mínimo 15 minutos').max(480, 'Máximo 8 horas'),
    depositAmount: z.number().min(0).optional(),
    totalAmount: z.number().min(0).optional(),
    notes: z.string().optional(),
  });
  ```

### Hooks

- [ ] `use-appointments.ts`:
  - `useQuery({ queryKey: ['appointments', studioId, date], ... })`
  - Acepta `date?: string` como filtro opcional

- [ ] `use-create-appointment.ts`:
  - `useMutation` → POST `/studios/:studioId/appointments`
  - `onSuccess`: invalidar `['appointments', studioId]` + cerrar modal + toast
  - `onError`: mapear `APPOINTMENT_CONFLICT` y `OUTSIDE_AVAILABILITY` a mensajes claros

- [ ] `use-transition-appointment.ts`:
  - `useMutation` → PATCH `/studios/:studioId/appointments/:id/status`
  - `onSuccess`: invalidar `['appointments', studioId]` + toast con nuevo estado

### Componentes

- [ ] `appointment-status-badge.tsx`:
  - Migrar `AppointmentStatusBadge` del feature dashboard a `features/appointments/components/`
  - Labels y colores:
    - `pending` → gris / "Pendiente"
    - `confirmed` → azul / "Confirmado"
    - `in_progress` → violeta / "En curso"
    - `completed` → verde / "Completado"
    - `cancelled` → rojo / "Cancelado"

- [ ] `appointment-card.tsx`:
  - Props: `{ appointment: Appointment; client: Client; artist: ArtistProfile }`
  - Muestra: nombre del cliente, artista, hora de inicio, duración, `AppointmentStatusBadge`
  - Menú de acciones: cambiar estado (según transiciones válidas)

- [ ] `appointment-form.tsx`:
  - React Hook Form + `zodResolver(createAppointmentSchema)`
  - Select de artistas activos del estudio (desde `useArtists`)
  - Select de clientes del estudio (desde `useClients`)
  - DateTimePicker para `scheduledAt`
  - Input numérico para `durationMin` con preset buttons (60, 90, 120, 180 min)
  - Inputs opcionales: `depositAmount`, `totalAmount`, `notes`

- [ ] `day-navigator.tsx`:
  - Botones `< Anterior` / `Hoy` / `Siguiente >`
  - Muestra la fecha seleccionada en formato `lunes 15 de abril`

### Página y ruta

- [ ] `site/src/pages/appointments-page.tsx`:
  - Header: título "Agenda" + botón "Nuevo turno" (abre modal con `AppointmentForm`)
  - `DayNavigator` para seleccionar el día
  - Lista de `AppointmentCard` ordenados por hora o `AppointmentsEmptyState`
  - Estado de carga: skeleton

- [ ] Agregar ruta en `App.tsx`: `{ path: '/agenda', element: <AppointmentsPage /> }`
- [ ] Actualizar `utils/nav-items.ts` — habilitar Agenda: `available: true`

---

## Tareas — UX Writing

### Formulario de nuevo turno

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Título | "Nuevo turno" | "Agendar turno" |
| Label artistId | "Artista" | "Artista asignado" |
| Label clientId | "Cliente" | "Cliente" |
| Label scheduledAt | "Fecha" | "Fecha y hora" |
| Label durationMin | "Duración" | "Duración estimada" |
| Hint durationMin | — | "¿Cuánto tiempo necesitás reservar para esta sesión?" |
| Label depositAmount | "Seña" | "Seña (opcional)" |
| Label totalAmount | "Total" | "Precio total (opcional)" |
| CTA | "Guardar" | "Agendar turno" |

### Estados del badge

| Estado | ✅ Label en UI |
|---|---|
| `pending` | "Pendiente" |
| `confirmed` | "Confirmado" |
| `in_progress` | "En curso" |
| `completed` | "Completado" |
| `cancelled` | "Cancelado" |

### Mensajes de error

| Código | ✅ Usar |
|---|---|
| `APPOINTMENT_CONFLICT` | "Ya hay un turno agendado en ese horario. Elegí otro bloque." |
| `OUTSIDE_AVAILABILITY` | "Ese horario está fuera del horario de atención del estudio. Revisá la configuración de disponibilidad." |

### Toast de éxito

| ✅ Usar |
|---|
| "Turno agendado. El artista quedó asignado para esa fecha." |

---

## Notas técnicas

- `AppointmentStatusBadge` ya existe en `features/dashboard/components/` — migrar a `features/appointments/` y actualizar el import en el dashboard.
- La validación de colisiones se hace en el use case, no en el controller — responsabilidad del dominio.
- `scheduledAt` se almacena como UTC en la DB. En la UI mostrar en timezone local del usuario (considerar `date-fns-tz` o `Intl.DateTimeFormat`).
- En Fase 1, la vista de agenda es una lista diaria simple (no calendario de grilla). El calendario tipo Google Calendar es Fase 2.
- El `durationMin` default configurable del estudio (R-APT-08) se expone como SHOULD — si `StudioAvailability.defaultBlockMin` existe, pre-llenar el campo; si no, usar 60 como fallback.

---

## Definición de Terminado (DoD)

- [ ] `POST /appointments` crea turno y valida contra disponibilidad del estudio
- [ ] `POST /appointments` retorna 409 ante colisión de horario
- [ ] `POST /appointments` retorna 422 ante horario fuera de disponibilidad
- [ ] `GET /appointments` filtra por rol: artista ve solo los suyos, founder ve todos
- [ ] `PATCH /appointments/:id/status` ejecuta transiciones válidas y rechaza las inválidas
- [ ] Tests unitarios de los use cases pasan en CI
- [ ] La ruta `/agenda` es accesible desde el sidebar
- [ ] `AppointmentsPage` muestra la lista del día con navegación entre días
- [ ] `AppointmentForm` se puede completar y enviar desde el navegador
- [ ] Los errores de colisión y disponibilidad muestran el mensaje de UX Writing (no mensajes técnicos)
- [ ] `AppointmentStatusBadge` migrado y reutilizado desde `features/appointments/`
- [ ] Al crear el turno, la lista se actualiza sin recargar la página
