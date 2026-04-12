# Tasks: agenda-turnos (US-109 Backend)

## Phase 1: Domain Exceptions

- [ ] 1.1 Agregar `AppointmentConflictException` en `src/domain/appointments/appointment.exceptions.ts`
- [ ] 1.2 Agregar `AppointmentOutsideAvailabilityException` en `src/domain/appointments/appointment.exceptions.ts`

## Phase 2: Use Cases Implementation

- [ ] 2.1 Actualizar `CreateAppointmentUseCase` para inyectar `STUDIO_AVAILABILITY_REPOSITORY`
- [ ] 2.2 Agregar validación de disponibilidad en `CreateAppointmentUseCase.execute()`:
  - Obtener availability del studio
  - Si existe, validar horario contra disponibilidad
  - Si no existe, permitir (graceful degradation)
- [ ] 2.3 Agregar detección de conflictos en `CreateAppointmentUseCase`:
  - Buscar appointments existentes en el rango de tiempo
  - Lanzar `AppointmentConflictException` si hay conflicto
- [ ] 2.4 Actualizar `FindAppointmentsByStudioUseCase` para aceptar `{ studioId, requesterId }`
- [ ] 2.5 Inyectar `STUDIO_MEMBERSHIP_REPOSITORY` en `FindAppointmentsByStudioUseCase`
- [ ] 2.6 Agregar lógica de filtrado por rol en `FindAppointmentsByStudioUseCase`:
  - Si FOUNDER → devolver todos
  - Si ARTIST → filtrar por artistId === requesterId

## Phase 3: Controller Update

- [ ] 3.1 Actualizar `AppointmentsController.findAll()` para pasar `requesterId: user.sub` al use case
- [ ] 3.2 Actualizar `AppointmentsController.create()` para pasar `studioId` al use case

## Phase 4: Testing

- [ ] 4.1 Escribir tests para `CreateAppointmentUseCase`:
  - Appointment válido sin disponibilidad configurada → permite crear
  - Appointment válido con disponibilidad → permite crear
  - Appointment con colisión de horario → lanza AppointmentConflictException
  - Appointment fuera de horario → lanza AppointmentOutsideAvailabilityException
- [ ] 4.2 Escribir tests para `FindAppointmentsByStudioUseCase`:
  - Founder ve todos los appointments
  - Artista solo ve los propios
  - Usuario sin membresía → error

## Phase 5: Integration

- [ ] 5.1 Correr tests existentes para verificar que no se rompen
- [ ] 5.2 Verificar que los endpoints funcionan correctamente con la API