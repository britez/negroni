# Backend Spec — US-109: Agenda y Turnos

## ADDED Requirements

### Requirement: Appointment Conflict Detection

When creating an appointment, the system MUST validate that the proposed time slot does not conflict with existing appointments for the same artist or within studio hours.

- GIVEN a request to create an appointment with `scheduledAt: "2026-04-15T14:00:00Z"` and `durationMin: 120`
- WHEN the studio has availability configured and another appointment exists at `14:00-16:00` on the same day
- THEN the system MUST reject the creation with `AppointmentConflictException` (HTTP 409)

- GIVEN a request to create an appointment with `scheduledAt: "2026-04-15T22:00:00Z"`
- WHEN the studio availability is configured from `10:00` to `20:00`
- THEN the system MUST reject the creation with `AppointmentOutsideAvailabilityException` (HTTP 422)

- GIVEN a request to create an appointment when no availability is configured
- WHEN the studio has no `StudioAvailability` record
- THEN the system MUST allow the creation (graceful degradation)

### Requirement: Role-Based Appointment Filtering

The system MUST filter appointments based on the requester's role.

- GIVEN a request from a user with role `FOUNDER`
- WHEN fetching appointments for the studio
- THEN the system MUST return ALL appointments in the studio

- GIVEN a request from a user with role `ARTIST`
- WHEN fetching appointments for the studio
- THEN the system MUST return ONLY appointments where `artistId === requesterId`

- GIVEN a request from a user with no membership in the studio
- WHEN fetching appointments
- THEN the system MUST reject with `ForbiddenException`

### Requirement: Appointment Creation Default Status

When creating an appointment, the system MUST set the initial status to `pending`.

- GIVEN a valid appointment creation request
- WHEN the appointment is successfully created
- THEN the response MUST include `"status": "pending"`

---

## MODIFIED Requirements

### Requirement: CreateAppointmentUseCase Input

The CreateAppointmentUseCase input MUST include `studioId` for availability validation.

(Previously: Input was `{ artistId, clientId, scheduledAt, durationMin, depositAmount?, totalAmount?, notes? }`)

- GIVEN a request with `studioId` in the input
- WHEN validating availability
- THEN the system MUST query `STUDIO_AVAILABILITY_REPOSITORY.findByStudio(studioId)`

### Requirement: FindAppointmentsByStudioUseCase Input

The FindAppointmentsByStudioUseCase MUST accept `requesterId` to determine role-based filtering.

(Previously: Input was `{ studioId: string }`)

- GIVEN a request with `requesterId` in the input
- WHEN resolving the user's role
- THEN the system MUST query `STUDIO_MEMBERSHIP_REPOSITORY.findByUserAndStudio`

---

## REMOVED Requirements

(N/A for this change)

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `APPOINTMENT_CONFLICT` | 409 | Ya existe un turno en ese bloque horario |
| `OUTSIDE_AVAILABILITY` | 422 | El horario elegido está fuera de la disponibilidad configurada |

---

## Acceptance Criteria Coverage

| Criterion | Covered | Scenario(s) |
|-----------|---------|-------------|
| 1. Crear appointment con todos los campos | ✅ | Appointment valid creation |
| 2. Rechazar fuera de disponibilidad | ✅ | Outside availability scenario |
| 3. Graceful degradation sin config | ✅ | No availability scenario |
| 4. Status default pending | ✅ | Default status scenario |
| 5. Founder ve todos / Artista ve propios | ✅ | Role-based filtering scenarios |
| 6. Transiciones de status | ✅ (existing) | Already implemented |
| 7. Agenda muestra turnos del día | ✅ (existing) | Already implemented in controller |
| 8. Appointment muestra info en vista | ✅ (existing) | Already implemented