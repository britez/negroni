# BE Spec — US-110: Disponibilidad del Estudio

**Historia origen:** US-110 del PRD §12
**Requisitos origen:** R-APT-08 (duración de bloque configurable), R-STU-xx (disponibilidad global del estudio)
**Fecha:** 2026-03-19
**Estado:** BORRADOR

---

## Endpoints

### GET /studios/:studioId/availability

Retorna la configuración de disponibilidad del estudio. Si no existe configuración, retorna `null` en `data` (no error).

```
Método:     GET
Path:       /studios/{studioId}/availability
Auth:       requerida (JwtGuard)
Input:      studioId: UUID en path
Output 200: StudioAvailabilityResponse o { data: null }
Casos de error:
  - 401 si token ausente o inválido
  - 404 si el estudio no existe
```

---

### PUT /studios/:studioId/availability

Crea o actualiza (upsert) la configuración de disponibilidad del estudio.
Solo el founder del estudio puede invocar este endpoint.

```
Método:     PUT
Path:       /studios/{studioId}/availability
Auth:       requerida (JwtGuard)
Input:      UpsertAvailabilityRequest en body
Output 200: StudioAvailabilityResponse (config guardada)
Casos de error:
  - 400 si el body es inválido (campos faltantes, tipos incorrectos, valores fuera de rango)
  - 400 si openTime >= closeTime en un día habilitado
  - 400 si defaultBlockMin no pertenece al enum permitido (15, 30, 60, 90, 120)
  - 401 si token ausente o inválido
  - 403 si el usuario autenticado no es founder del estudio
  - 404 si el estudio no existe
```

---

### GET /studios/:studioId/availability/blocks

Calcula y retorna los bloques de tiempo disponibles para una fecha dada.
Descuenta los appointments ya agendados (status != 'cancelled') considerando su duración.
Si no hay configuración, o el día no está habilitado, retorna lista vacía — nunca error.

```
Método:     GET
Path:       /studios/{studioId}/availability/blocks
Auth:       requerida (JwtGuard)
Input:
  - studioId: UUID en path
  - date: string query param (formato YYYY-MM-DD, requerido)
Output 200: AvailableBlocksResponse
Casos de error:
  - 400 si date está ausente o tiene formato inválido
  - 401 si token ausente o inválido
  - 404 si el estudio no existe
```

---

## Contrato OpenAPI

```yaml
# Contrato OpenAPI — US-110: Disponibilidad del Estudio
# Requisitos origen: R-APT-08

openapi: "3.0.3"
info:
  title: Negroni API — Studio Availability
  version: "1.0"

paths:
  /studios/{studioId}/availability:
    get:
      summary: Get studio availability configuration
      tags: [studios]
      security:
        - bearerAuth: []
      parameters:
        - name: studioId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Availability configuration (null if not set)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/StudioAvailabilityResponse'
        '401':
          $ref: '#/components/responses/UnauthorizedError'
        '404':
          $ref: '#/components/responses/NotFoundError'

    put:
      summary: Upsert studio availability configuration
      tags: [studios]
      security:
        - bearerAuth: []
      parameters:
        - name: studioId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UpsertAvailabilityRequest'
      responses:
        '200':
          description: Availability configuration saved
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/StudioAvailabilityResponse'
        '400':
          $ref: '#/components/responses/ValidationError'
        '401':
          $ref: '#/components/responses/UnauthorizedError'
        '403':
          $ref: '#/components/responses/ForbiddenError'
        '404':
          $ref: '#/components/responses/NotFoundError'

  /studios/{studioId}/availability/blocks:
    get:
      summary: Get available time blocks for a date
      tags: [studios]
      security:
        - bearerAuth: []
      parameters:
        - name: studioId
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: date
          in: query
          required: true
          schema:
            type: string
            pattern: '^\d{4}-\d{2}-\d{2}$'
          example: "2026-04-15"
          description: Date in YYYY-MM-DD format
      responses:
        '200':
          description: Available blocks for the date (empty array if day disabled or no config)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AvailableBlocksResponse'
        '400':
          $ref: '#/components/responses/ValidationError'
        '401':
          $ref: '#/components/responses/UnauthorizedError'
        '404':
          $ref: '#/components/responses/NotFoundError'

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    DaySchedule:
      type: object
      required: [enabled, openTime, closeTime]
      properties:
        enabled:
          type: boolean
          description: Whether this day is a working day
          example: true
        openTime:
          type: string
          pattern: '^\d{2}:\d{2}$'
          description: Opening time in HH:mm format
          example: "10:00"
        closeTime:
          type: string
          pattern: '^\d{2}:\d{2}$'
          description: Closing time in HH:mm format (exclusive — blocks are generated up to but not past this time)
          example: "20:00"

    WeekSchedule:
      type: object
      required: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
      properties:
        monday:
          $ref: '#/components/schemas/DaySchedule'
        tuesday:
          $ref: '#/components/schemas/DaySchedule'
        wednesday:
          $ref: '#/components/schemas/DaySchedule'
        thursday:
          $ref: '#/components/schemas/DaySchedule'
        friday:
          $ref: '#/components/schemas/DaySchedule'
        saturday:
          $ref: '#/components/schemas/DaySchedule'
        sunday:
          $ref: '#/components/schemas/DaySchedule'

    UpsertAvailabilityRequest:
      type: object
      required: [schedule, defaultBlockMin]
      properties:
        schedule:
          $ref: '#/components/schemas/WeekSchedule'
        defaultBlockMin:
          type: integer
          enum: [15, 30, 60, 90, 120]
          description: Default appointment block duration in minutes
          example: 90

    StudioAvailabilityData:
      type: object
      required: [id, studioId, schedule, defaultBlockMin, createdAt, updatedAt]
      properties:
        id:
          type: string
          format: uuid
          example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
        studioId:
          type: string
          format: uuid
          example: "b2c3d4e5-f6a7-8901-bcde-f12345678901"
        schedule:
          $ref: '#/components/schemas/WeekSchedule'
        defaultBlockMin:
          type: integer
          enum: [15, 30, 60, 90, 120]
          example: 90
        createdAt:
          type: string
          format: date-time
          example: "2026-04-01T00:00:00.000Z"
        updatedAt:
          type: string
          format: date-time
          example: "2026-04-01T10:00:00.000Z"

    StudioAvailabilityResponse:
      type: object
      required: [data]
      properties:
        data:
          nullable: true
          oneOf:
            - $ref: '#/components/schemas/StudioAvailabilityData'
            - type: "null"

    TimeBlock:
      type: object
      required: [startTime, endTime, available]
      properties:
        startTime:
          type: string
          pattern: '^\d{2}:\d{2}$'
          description: Block start in HH:mm
          example: "10:00"
        endTime:
          type: string
          pattern: '^\d{2}:\d{2}$'
          description: Block end in HH:mm
          example: "11:30"
        available:
          type: boolean
          description: True if no appointment occupies this block
          example: true

    AvailableBlocksResponse:
      type: object
      required: [data]
      properties:
        data:
          type: object
          required: [date, dayOfWeek, defaultBlockMin, blocks]
          properties:
            date:
              type: string
              format: date
              example: "2026-04-15"
            dayOfWeek:
              type: string
              enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
              example: "wednesday"
            defaultBlockMin:
              type: integer
              example: 90
              nullable: true
              description: null if no availability config exists for this studio
            blocks:
              type: array
              items:
                $ref: '#/components/schemas/TimeBlock'

    ErrorResponse:
      type: object
      required: [code, message]
      properties:
        code:
          type: string
          description: Machine-readable error code
          example: STUDIO_AVAILABILITY_NOT_FOUNDER
        message:
          type: string
          description: Human-readable error message
          example: "Solo el founder puede modificar la disponibilidad del estudio"
        details:
          type: object
          description: Additional optional context

  responses:
    ValidationError:
      description: Input validation failed
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
    UnauthorizedError:
      description: Missing or invalid authentication token
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
    ForbiddenError:
      description: Authenticated user lacks permission for this action
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
    NotFoundError:
      description: Resource not found
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
```

---

## Esquema de errores

| Error ID | HTTP | Cuándo | Mensaje |
|---|---|---|---|
| `STUDIO_NOT_FOUND` | 404 | El `studioId` no corresponde a un estudio existente | "No se encontró el estudio con id {studioId}" |
| `STUDIO_AVAILABILITY_NOT_FOUNDER` | 403 | El usuario autenticado tiene rol `artist` (no `founder`) en el estudio | "Solo el founder puede modificar la disponibilidad del estudio" |
| `STUDIO_AVAILABILITY_INVALID_SCHEDULE` | 400 | `openTime >= closeTime` en un día habilitado | "El horario de cierre debe ser posterior al de apertura en el día {day}" |
| `STUDIO_AVAILABILITY_INVALID_BLOCK_MIN` | 400 | `defaultBlockMin` no es uno de [15, 30, 60, 90, 120] | "La duración del bloque debe ser 15, 30, 60, 90 o 120 minutos" |
| `STUDIO_AVAILABILITY_INVALID_DATE` | 400 | El query param `date` está ausente o tiene formato distinto a YYYY-MM-DD | "El parámetro 'date' es requerido y debe tener formato YYYY-MM-DD" |
| `STUDIO_AVAILABILITY_INVALID_TIME_FORMAT` | 400 | `openTime` o `closeTime` no cumplen el patrón HH:mm | "El horario debe tener formato HH:mm (ej: 09:00)" |

**Nota:** Los errores de validación de DTO que maneja el `ValidationPipe` de NestJS devuelven 400 automáticamente con el mensaje estándar de `class-validator`. Los errores de dominio listados arriba son los que se lanzan desde los use cases.

---

## Contratos de capas

### Patrón hexagonal

#### PUT — UpsertStudioAvailabilityUseCase

```
Interface HTTP → Application (UpsertStudioAvailabilityUseCase):
  Input:
    studioId:        string (UUID)
    requesterId:     string (UUID, del JwtPayload.sub)
    schedule:        Record<DayOfWeek, DaySchedule>
    defaultBlockMin: 15 | 30 | 60 | 90 | 120
  Output:
    StudioAvailability (entidad de dominio)
  Errors (dominio):
    StudioNotFoundException           → 404
    StudioAvailabilityForbiddenException → 403
    StudioAvailabilityInvalidScheduleException → 400

Application → Domain:
  Entidades: StudioAvailability
  Reglas de negocio validadas en el use case:
    1. El estudio referenciado por studioId existe (consulta StudioRepository)
    2. El requester tiene membership con role = FOUNDER en ese estudio
    3. openTime < closeTime para todo día con enabled: true
    4. defaultBlockMin ∈ {15, 30, 60, 90, 120}
  Reglas NO validadas en use case (responsabilidad del DTO con class-validator):
    - Presencia de todos los 7 días en schedule
    - Formato HH:mm en openTime/closeTime
    - Tipo correcto de defaultBlockMin

Application → Infrastructure (ports):
  IStudioRepository.findById(studioId)
  IStudioMembershipRepository.findByUserAndStudio(requesterId, studioId)
  IStudioAvailabilityRepository.findByStudio(studioId)   ← para upsert
  IStudioAvailabilityRepository.save(availability)
```

#### GET blocks — GetAvailableBlocksUseCase

```
Interface HTTP → Application (GetAvailableBlocksUseCase):
  Input:
    studioId: string (UUID)
    date:     string (YYYY-MM-DD, validado en controller antes de entrar al use case)
  Output:
    {
      date:           string
      dayOfWeek:      DayOfWeek
      defaultBlockMin: number | null
      blocks:         Array<{ startTime: string; endTime: string; available: boolean }>
    }
  Errors (dominio):
    StudioNotFoundException → 404
    (todos los demás casos son retorno vacío, no error)

Application → Domain:
  Entidades: StudioAvailability, Appointment
  Reglas de negocio:
    1. Si no hay StudioAvailability → retornar blocks: []
    2. Determinar DayOfWeek de la fecha dada
    3. Si schedule[dayOfWeek].enabled === false → retornar blocks: []
    4. Generar bloques desde openTime hasta closeTime con paso defaultBlockMin
       - Un bloque [start, end) se incluye solo si end <= closeTime
    5. Para cada bloque: marcar available = false si existe un appointment con:
       - scheduledAt.date === date
       - status !== 'cancelled'
       - El intervalo [scheduledAt.time, scheduledAt.time + durationMin) solapa con [startTime, endTime)
       Solapamiento: dos intervalos [a,b) y [c,d) solapan si a < d && c < b

Application → Infrastructure (ports):
  IStudioRepository.findById(studioId)
  IStudioAvailabilityRepository.findByStudio(studioId)
  IAppointmentRepository.findByStudioAndDate(studioId, date)  ← método nuevo a agregar
```

#### GET availability — GetStudioAvailabilityUseCase

```
Interface HTTP → Application (GetStudioAvailabilityUseCase):
  Input:
    studioId: string (UUID)
  Output:
    StudioAvailability | null
  Errors (dominio):
    StudioNotFoundException → 404

Application → Infrastructure (ports):
  IStudioRepository.findById(studioId)
  IStudioAvailabilityRepository.findByStudio(studioId)
```

---

## Escenarios de test

### UC1 — UpsertStudioAvailabilityUseCase

#### Escenario 1.1: Crear configuración nueva
- GIVEN: Estudio existe; requester es founder; no existe StudioAvailability para el estudio
- WHEN: Se ejecuta `UpsertStudioAvailabilityUseCase` con schedule completo y `defaultBlockMin: 90`
- THEN: Se crea un nuevo `StudioAvailability` y se persiste; se retorna la entidad con id generado
- Type: unit

#### Escenario 1.2: Actualizar configuración existente (upsert)
- GIVEN: Estudio existe; requester es founder; ya existe StudioAvailability
- WHEN: Se ejecuta `UpsertStudioAvailabilityUseCase` con nuevo `defaultBlockMin: 60`
- THEN: Se actualiza el registro existente (no se crea uno nuevo); se retorna la entidad actualizada
- Type: unit

#### Escenario 1.3: Requester sin rol founder
- GIVEN: Estudio existe; requester tiene rol `artist` en el estudio
- WHEN: Se ejecuta `UpsertStudioAvailabilityUseCase`
- THEN: Se lanza `StudioAvailabilityForbiddenException` (→ 403)
- Type: unit

#### Escenario 1.4: Estudio no existe
- GIVEN: studioId no corresponde a ningún studio
- WHEN: Se ejecuta `UpsertStudioAvailabilityUseCase`
- THEN: Se lanza `StudioNotFoundException` (→ 404)
- Type: unit

#### Escenario 1.5: openTime >= closeTime en día habilitado
- GIVEN: Estudio existe; requester es founder; schedule con monday.enabled=true, openTime="20:00", closeTime="10:00"
- WHEN: Se ejecuta `UpsertStudioAvailabilityUseCase`
- THEN: Se lanza `StudioAvailabilityInvalidScheduleException` (→ 400)
- Type: unit

#### Escenario 1.6: PUT /studios/:studioId/availability — integración happy path
- GIVEN: Estudio existente, token de founder válido
- WHEN: PUT con body válido
- THEN: Response 200 con la configuración guardada, estructura coincide con OpenAPI
- Type: integration

#### Escenario 1.7: PUT sin ser founder — integración
- GIVEN: Token de usuario con rol `artist`
- WHEN: PUT con body válido
- THEN: Response 403 con code `STUDIO_AVAILABILITY_NOT_FOUNDER`
- Type: integration

---

### UC2 — GetAvailableBlocksUseCase

#### Escenario 2.1: Día habilitado sin appointments
- GIVEN: StudioAvailability con monday enabled, openTime="10:00", closeTime="13:00", defaultBlockMin=60; no hay appointments para esa fecha
- WHEN: GetAvailableBlocksUseCase con date = lunes
- THEN: Retorna 3 bloques: [10:00-11:00, 11:00-12:00, 12:00-13:00], todos `available: true`
- Type: unit

#### Escenario 2.2: Día habilitado con appointment que ocupa bloques
- GIVEN: StudioAvailability con wednesday enabled, openTime="10:00", closeTime="14:00", defaultBlockMin=90; appointment confirmed scheduledAt=11:30, durationMin=120
- WHEN: GetAvailableBlocksUseCase con fecha = miércoles
- THEN: Bloques [10:00-11:30] available: true; [11:30-13:00] available: false; [12:00-13:30] NOT incluido (solaparía con appointment)
  Detalle: bloques son 10:00-11:30 y 11:30-13:00; appointment 11:30-13:30 solapa con 11:30-13:00 → false
- Type: unit

#### Escenario 2.3: Día no habilitado
- GIVEN: StudioAvailability con saturday.enabled=false
- WHEN: GetAvailableBlocksUseCase con date = sábado
- THEN: Retorna `blocks: []`, `dayOfWeek: "saturday"`, `defaultBlockMin: 90`
- Type: unit

#### Escenario 2.4: Sin configuración de disponibilidad
- GIVEN: No existe StudioAvailability para el estudio
- WHEN: GetAvailableBlocksUseCase con cualquier fecha
- THEN: Retorna `blocks: []`, `defaultBlockMin: null` — sin lanzar excepción
- Type: unit

#### Escenario 2.5: Bloque al límite de cierre no se incluye si no cabe completo
- GIVEN: StudioAvailability con openTime="10:00", closeTime="11:30", defaultBlockMin=60
- WHEN: GetAvailableBlocksUseCase
- THEN: Solo un bloque: [10:00-11:00]; el bloque [11:00-12:00] NO se incluye porque endTime=12:00 > closeTime=11:30
- Type: unit

#### Escenario 2.6: Appointment cancelado no bloquea bloques
- GIVEN: StudioAvailability día habilitado; appointment con status='cancelled' en el mismo horario
- WHEN: GetAvailableBlocksUseCase
- THEN: Los bloques en ese horario siguen `available: true`
- Type: unit

#### Escenario 2.7: GET blocks happy path — integración
- GIVEN: Estudio con configuración; fecha válida con un día habilitado; token válido
- WHEN: GET /studios/:studioId/availability/blocks?date=YYYY-MM-DD
- THEN: Response 200 con blocks calculados; estructura coincide con OpenAPI
- Type: integration

#### Escenario 2.8: GET blocks sin configuración — integración
- GIVEN: Estudio sin StudioAvailability; token válido
- WHEN: GET /studios/:studioId/availability/blocks?date=2026-04-15
- THEN: Response 200 con `blocks: []`, `defaultBlockMin: null` — no 404, no 500
- Type: integration

#### Escenario 2.9: date param ausente — integración
- GIVEN: Token válido, estudio existente
- WHEN: GET /studios/:studioId/availability/blocks (sin query param date)
- THEN: Response 400 con code `STUDIO_AVAILABILITY_INVALID_DATE`
- Type: integration

---

### UC3 — GetStudioAvailabilityUseCase

#### Escenario 3.1: Estudio con configuración
- GIVEN: Existe StudioAvailability para el estudio
- WHEN: GetStudioAvailabilityUseCase con studioId
- THEN: Retorna la entidad StudioAvailability
- Type: unit

#### Escenario 3.2: Estudio sin configuración
- GIVEN: No existe StudioAvailability para el estudio
- WHEN: GetStudioAvailabilityUseCase
- THEN: Retorna null — sin lanzar excepción
- Type: unit

#### Escenario 3.3: GET availability — integración happy path
- GIVEN: Estudio con configuración; token válido
- WHEN: GET /studios/:studioId/availability
- THEN: Response 200 con `data` no nulo; estructura coincide con OpenAPI
- Type: integration

#### Escenario 3.4: GET availability sin configuración — integración
- GIVEN: Estudio sin configuración; token válido
- WHEN: GET /studios/:studioId/availability
- THEN: Response 200 con `data: null` — no error
- Type: integration

---

## Decisiones técnicas a revisar

1. **GET /availability no estaba en el US original.** El US solo especifica `PUT` y `GET /blocks`. Sin embargo, el FE-AGENT necesita precargar el formulario de configuración existente. Se agrega `GET /studios/:studioId/availability` para exponer la configuración actual. Si el PO quiere omitirlo en Fase 1 y que el frontend opere solo con el PUT (upsert ciego), se puede suprimir.

2. **IAppointmentRepository necesita método nuevo.** `GetAvailableBlocksUseCase` requiere buscar appointments por estudio y fecha. El repositorio actual solo tiene `findByStudio(studioId)` sin filtro por fecha. Se deberá agregar `findByStudioAndDate(studioId: string, date: string): Promise<Appointment[]>` al port y su implementación MikroORM. Alternativa: cargar todos con `findByStudio` y filtrar en memoria — ineficiente, no recomendado para producción.

3. **Validación de openTime/closeTime.** La validación de formato HH:mm se hace en el DTO (class-validator). La validación de lógica (openTime < closeTime) se hace en el use case. Esto sigue el patrón del proyecto — el DTO valida forma, el dominio valida semántica.

4. **`defaultBlockMin` en AvailableBlocksResponse es nullable.** Cuando no hay configuración y `blocks: []`, se retorna `defaultBlockMin: null` para que el frontend pueda distinguir "día libre" de "sin configuración". Alternativa: omitir el campo cuando no hay config. La opción nullable es más explícita.

5. **Solapamiento de bloques con appointments.** El algoritmo usa comparación de intervalos semiabiertos [start, end) para determinar solapamiento. Un appointment que termina exactamente cuando empieza el bloque siguiente NO es conflicto. Este edge case está cubierto por el escenario 2.2.
