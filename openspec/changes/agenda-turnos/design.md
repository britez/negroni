# Design: US-109 Agenda y Turnos (Backend)

## Technical Approach

Agregar validación de disponibilidad y filtrado por rol a los use cases existentes de Appointment. Se mantiene la infraestructura existente y se extiende con nuevas inyecciones de dependencias.

## Architecture Decisions

### Decision: Graceful Degradation for Availability

**Choice**: Si no hay configuración de disponibilidad, permitir crear appointments sin validación.
**Alternatives considered**: Bloquear creación hasta que US-110 esté configurada.
**Rationale**: Evita bloqueos en onboarding inicial. El estudio puede configurar disponibilidad después.

### Decision: Conflict Detection Scope

**Choice**: Validar conflictos solo contra appointments existentes (no contra la disponibilidad configurada directamente).
**Alternatives considered**: Validar contra ambos, disponibilidad y appointments existentes.
**Rationale**: Keep it simple. La disponibilidad se usa para determinar si validar o no, luego se chequean collisions con otros appointments.

### Decision: Role Resolution via Membership Repository

**Choice**: Usar `StudioMembershipRepository.findByUserAndStudio` para obtener rol.
**Alternatives considered**: Obtener rol del JWT token diretamente.
**Rationale**: El membership repository ya tiene la lógica de membresías. El token puede no tener el studio actual.

## Data Flow

```
CreateAppointment:
  Controller ──► CreateAppointmentUseCase ──► StudioAvailabilityRepository.findByStudio
                                                    │
                                                    ▼ (if exists)
                                          AppointmentRepository.findByStudioAndDate
                                                    │
                                                    ▼ (if conflict)
                                          AppointmentConflictException
                                          
FindAppointments:
  Controller ──► FindAppointmentsByStudioUseCase ──► StudioMembershipRepository.findByUserAndStudio
                                                          │
                                                          ▼ (FOUNDER)
                                                AppointmentRepository.findByStudio (all)
                                                          │
                                                          ▼ (ARTIST)
                                                AppointmentRepository.findByArtist(requesterId)
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/domain/appointments/appointment.exceptions.ts` | Modify | Agregar AppointmentConflictException y AppointmentOutsideAvailabilityException |
| `src/application/appointments/use-cases/create-appointment.use-case.ts` | Modify | Inyectar StudioAvailabilityRepository, validar disponibilidad |
| `src/application/appointments/use-cases/find-appointments-by-studio.use-case.ts` | Modify | Cambiar input a `{ studioId, requesterId }`, inyectar StudioMembershipRepository |
| `src/infrastructure/appointments/http/appointments.controller.ts` | Modify | Pasar requesterId desde JWT al use case |
| `src/application/appointments/use-cases/create-appointment.use-case.spec.ts` | Modify | Agregar tests de validación de disponibilidad |
| `src/application/appointments/use-cases/find-appointments-by-studio.use-case.spec.ts` | Modify | Agregar tests de filtrado por rol |

## Interfaces / Contracts

```typescript
// CreateAppointmentInput (ya tiene studioId)
export interface CreateAppointmentInput {
  studioId: string;
  artistId: string;
  clientId: string;
  scheduledAt: Date;
  durationMin: number;
  depositAmount?: number;
  totalAmount?: number;
  notes?: string;
}

// Nuevo input para FindAppointmentsByStudio
export interface FindAppointmentsByStudioInput {
  studioId: string;
  requesterId: string;
}

// Exceptions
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

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | CreateAppointment con/sin disponibilidad, conflictos, rol filtering | Jest mocks de repositories |

## Migration / Rollout

No migration required. Solo cambios en código y tests.

## Open Questions

- [ ] ¿Necesitamos validar que el `artistId` pertenece al studio? (Ya existe validación en controller via StudioContextGuard)
- [ ] ¿El filtro por fecha es necesario en backend o solo en frontend? (El controller ya tiene `findByStudioAndDate`)