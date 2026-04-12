# Proposal: agenda-turnos (US-109 Backend)

## Intent

Implementar el hardening del backend para la gestión de turnos (appointments): validación contra disponibilidad del estudio (US-110) y filtrado por rol (founder vs artista). La infraestructura de Appointment ya existe — esta US agrega validación de horarios y permisos.

## Scope

### In Scope
- Validación de disponibilidad del estudio en `CreateAppointmentUseCase`
- Excepciones: `AppointmentConflictException` (409) y `AppointmentOutsideAvailabilityException` (422)
- Graceful degradation si US-110 no está configurada
- Filtrado por rol en `FindAppointmentsByStudioUseCase` (artist vs founder)
- Tests unitarios para los use cases

### Out of Scope
- Frontend (Agenda UI) — se implementa en otra US
- Transiciones de status — ya existen
- Endpoint con filtro por fecha (opcional v1)

## Approach

1. Crear exceptions en `domain/appointments/appointment.exceptions.ts`
2. Actualizar `CreateAppointmentUseCase` para inyectar `STUDIO_AVAILABILITY_REPOSITORY` y validar
3. Actualizar `FindAppointmentsByStudioUseCase` para filtrar por rol
4. Actualizar `AppointmentsController` para pasar `requesterId`
5. Escribir tests cubriendo todos los casos de aceptación

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/domain/appointments/appointment.exceptions.ts` | Modified | Agregar AppointmentConflictException y AppointmentOutsideAvailabilityException |
| `src/application/appointments/use-cases/create-appointment.use-case.ts` | Modified | Inyectar availability repo y validar horario |
| `src/application/appointments/use-cases/find-appointments-by-studio.use-case.ts` | Modified | Filtrar por requesterId según rol |
| `src/infrastructure/appointments/http/appointments.controller.ts` | Modified | Pasar requesterId al use case |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Dependencia circular con availability repo | Medium | Inyectar como interfaz, no hay dependencia circular real |
| Tests quebrados por cambio de interfaz | Low | Mantener compatibilidad donde sea posible |

## Rollback Plan

Revertir cambios en use cases y controller. Las exceptions no afectan otros flujos.

## Dependencies

- US-110 (Disponibilidad del Estudio) — el `STUDIO_AVAILABILITY_REPOSITORY` debe existir

## Success Criteria

- [ ] `CreateAppointmentUseCase` valida contra disponibilidad del estudio
- [ ] Colisiones de horario lanzan 409 con error apropiado
- [ ] Horarios fuera de disponibilidad lanzan 422
- [ ] Sin disponibilidad configurada → permite crear (graceful degradation)
- [ ] Founder ve todos los appointments del estudio
- [ ] Artista solo ve sus propios appointments
- [ ] Tests pasando