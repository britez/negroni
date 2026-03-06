# ADR-006: BullMQ para jobs asíncronos

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

Negroni necesita ejecutar operaciones asíncronas desacopladas del ciclo de vida del request HTTP. Los casos de uso identificados en el MVP son:

- Envío de email de invitación al artista (cuando el Founder invita)
- Recordatorio de turno por email al cliente (24hs antes del appointment)
- Generación de PDF de comprobante de pago

En fases posteriores se agregarán notificaciones por WhatsApp (Fase 4).

## Decisión

Usar **BullMQ** como sistema de cola de trabajos, con **Redis** como broker.

## Motivos

1. **Desacoplamiento**: el endpoint HTTP retorna inmediatamente sin esperar a que el email sea enviado. Si el proveedor de email está caído, el request del usuario no falla.
2. **Reintentos automáticos**: BullMQ reintenta jobs fallidos con backoff exponencial configurable. Un email que falla temporalmente se reintenta sin intervención manual.
3. **Visibilidad**: BullMQ provee métricas de jobs completados, fallidos y en espera. Esencial para monitorear la entrega de recordatorios.
4. **Preparación para WhatsApp**: la misma infraestructura de queues que se usa para emails servirá para las notificaciones de WhatsApp en Fase 4, sin cambios arquitectónicos.
5. **Redis ya está en el stack**: Redis es necesario para caché de sesiones y otras necesidades; no agrega una nueva dependencia de infraestructura.
6. **Integración oficial con NestJS**: `@nestjs/bullmq` tiene soporte de primera clase.

## Implementación

```
POST /appointments (crear turno)
  → AppointmentsController
    → CreateAppointmentUseCase
      → appointmentRepo.save()
      → notificationQueue.add('appointment-reminder', { appointmentId, ... }, { delay: 24h })
      → return 201 Created (inmediato)

Worker (background):
  → NotificationProcessor
    → @Process('appointment-reminder')
      → leer appointment de DB
      → emailAdapter.sendReminderEmail(client, appointment)
```

## Consecuencias

- Redis es una dependencia de infraestructura requerida en todos los entornos (desarrollo, staging, producción).
- Los jobs no ejecutados (ej: si Redis se reinicia) se recuperan automáticamente gracias a la persistencia de BullMQ en Redis.
- Para el monitoreo se puede usar **Bull Board** como UI web para ver el estado de las queues.

## Alternativas consideradas

| Opción | Descartada por |
|---|---|
| Llamada directa en el request (síncrona) | Si el proveedor de email falla, el request del usuario falla; no hay reintentos |
| `@nestjs/schedule` (cron) | Sirve para tareas periódicas, no para jobs por evento disparados dinámicamente |
| AWS SQS / Google Pub-Sub | Dependencia de cloud vendor; overhead en MVP; añade costo |
| Agenda.js (MongoDB-based) | No usamos MongoDB; agrega una BD extra solo para jobs |
| **BullMQ + Redis** | ✅ Seleccionado |
