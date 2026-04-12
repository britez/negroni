# Backend Specification — deal-potencial (US-108)

> Change: deal-potencial
> Domain: backend / tattoo-works bounded context
> Type: New (no existing spec for this domain)
> US Origin: US-108 — Registrar Deal Potencial

---

## Purpose

Define the behavioral contracts for the `tattoo-works` bounded context. This context
introduces `TattooWork` as the central business entity representing a potential tattoo
deal registered against a client. Phase 1 covers creation (`draft` status) and retrieval
of works by client.

---

## Domain Layer

### Requirement: TattooWork entity creation with draft status

A new `TattooWork` entity MUST be created with `status: 'draft'` on initial registration.
The entity SHALL contain: `id`, `studioId`, `clientId`, `artistId` (optional),
`description` (required), `bodyArea` (optional), `style` (optional),
`estimatedSessions` (optional), `estimatedBudget` (optional), `notes` (optional),
`status`, `createdByUserId`, `createdAt`, `updatedAt`.

#### Scenario: Minimum viable TattooWork

- GIVEN a valid `studioId`, `clientId`, `description`, and `createdByUserId`
- WHEN `CreateTattooWorkUseCase.execute` is called with only those fields
- THEN a `TattooWork` entity is returned with `status = 'draft'`
- AND `artistId` is `undefined`
- AND `bodyArea`, `style`, `estimatedSessions`, `estimatedBudget`, `notes` are `undefined`

#### Scenario: Full TattooWork with all optional fields

- GIVEN all fields provided including `artistId`, `bodyArea`, `style`, `estimatedSessions`, `estimatedBudget`, `notes`
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN a `TattooWork` entity is returned with all fields populated
- AND `status = 'draft'`

### Requirement: TattooWorkStatus lifecycle (Phase 1 scope)

The system MUST support the following status values: `draft`, `quoted`, `scheduled`,
`in_progress`, `completed`, `cancelled`. In Phase 1, only `draft` status is assigned
at creation. Status transitions are NOT implemented in this phase.

### Requirement: TattooStyle enum

The system MUST accept only these style values: `blackwork`, `realismo`, `japones`,
`neotradicional`, `acuarela`, `geometrico`, `dotwork`, `otro`. Any other value MUST
be rejected with a 400 validation error.

---

## Application Layer — Use Cases

### Requirement: CreateTattooWorkUseCase — client cross-tenant validation

The use case MUST validate that the provided `clientId` belongs to the given `studioId`.
If the client does not exist or belongs to a different studio, the system SHALL throw
`ClientNotFoundException` (HTTP 404).

#### Scenario: Client belongs to the studio

- GIVEN `clientId` belongs to `studioId`
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN the use case proceeds to artist resolution
- AND the work is saved

#### Scenario: Client does not exist

- GIVEN `clientId` does not exist in the database
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `ClientNotFoundException` is thrown
- AND no `TattooWork` is persisted

#### Scenario: Client belongs to a different studio

- GIVEN `clientId` exists but with a different `studioId`
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `ClientNotFoundException` is thrown
- AND no `TattooWork` is persisted

### Requirement: CreateTattooWorkUseCase — artist cross-tenant validation

When an explicit `artistId` is provided, the use case MUST validate that the artist
profile exists and belongs to the given `studioId`. If not, the system SHALL throw
`ArtistProfileNotFoundException` (HTTP 404). The use case MUST NOT call
`findByUserId` when an explicit `artistId` is given.

#### Scenario: Explicit artistId valid

- GIVEN `artistId` provided and the artist profile exists in the studio
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `resolvedArtistId = artistId`
- AND `findByUserId` is NOT called

#### Scenario: Explicit artistId not found

- GIVEN `artistId` provided but no matching artist profile exists
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `ArtistProfileNotFoundException` is thrown
- AND no `TattooWork` is persisted

#### Scenario: Explicit artistId belongs to different studio

- GIVEN `artistId` provided but the profile's `studioId` does not match
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `ArtistProfileNotFoundException` is thrown

### Requirement: CreateTattooWorkUseCase — artist auto-assignment

When NO `artistId` is provided, the use case SHOULD auto-assign the artist if the
requesting user has an active artist profile in the same studio.

#### Scenario: Creator is an artist in the same studio

- GIVEN no `artistId` in input
- AND `createdByUserId` maps to an `ArtistProfile` with matching `studioId`
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `resolvedArtistId = creatorProfile.id`

#### Scenario: Creator is a founder (no artist profile)

- GIVEN no `artistId` in input
- AND `createdByUserId` has no artist profile in the studio
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `resolvedArtistId = undefined`

#### Scenario: Creator has artist profile in a different studio

- GIVEN no `artistId` in input
- AND `createdByUserId` has an artist profile but in a different studio
- WHEN `CreateTattooWorkUseCase.execute` is called
- THEN `resolvedArtistId = undefined`

### Requirement: FindTattooWorksByClientUseCase — list works by client

The use case MUST return all `TattooWork` entities for a given `clientId` within a
`studioId`, ordered by `createdAt DESC`. An empty array is a valid response (not an error).

#### Scenario: Client has works

- GIVEN `clientId` and `studioId` are valid
- AND the client has 3 registered works
- WHEN `FindTattooWorksByClientUseCase.execute` is called
- THEN an array of 3 `TattooWork` entities is returned
- AND the array is ordered by `createdAt DESC`

#### Scenario: Client has no works

- GIVEN `clientId` and `studioId` are valid
- AND the client has no registered works
- WHEN `FindTattooWorksByClientUseCase.execute` is called
- THEN an empty array `[]` is returned

---

## Infrastructure Layer — HTTP

### Requirement: POST endpoint — create tattoo work

`POST /api/v1/studios/:studioId/clients/:clientId/works`

The endpoint MUST:
- Require a valid JWT Bearer token (`JwtGuard`)
- Require studio context validation (`StudioContextGuard`)
- Accept `CreateTattooWorkDto` as request body
- Extract `createdByUserId` from the JWT payload (`user.sub`) — NOT from the body
- Return HTTP 201 on success with the created `TattooWork` in `{ data: TattooWork }`
- Return HTTP 404 with structured error when client or artist is not found
- Return HTTP 400 with validation errors when the body fails DTO validation

```yaml
openapi: "3.0.3"
paths:
  /api/v1/studios/{studioId}/clients/{clientId}/works:
    post:
      summary: Register a potential deal (tattoo work) for a client
      tags: [tattoo-works]
      security:
        - bearerAuth: []
      parameters:
        - name: studioId
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: clientId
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
              $ref: '#/components/schemas/CreateTattooWorkDto'
      responses:
        '201':
          description: TattooWork created
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    $ref: '#/components/schemas/TattooWork'
        '400':
          description: Validation error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ValidationError'
        '401':
          description: Unauthorized — missing or invalid JWT
        '404':
          description: Client or artist profile not found in this studio
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/NotFoundError'
```

#### Scenario: Successful creation — minimal body

- GIVEN a valid JWT and a body `{ "description": "Manga sleeve" }`
- WHEN `POST /api/v1/studios/:studioId/clients/:clientId/works` is called
- THEN response status is 201
- AND response body is `{ "data": { "id": "...", "status": "draft", ... } }`

#### Scenario: Missing description field

- GIVEN a valid JWT and a body without `description`
- WHEN `POST /api/v1/studios/:studioId/clients/:clientId/works` is called
- THEN response status is 400
- AND response body contains validation error for `description`

#### Scenario: Invalid style value

- GIVEN a body with `"style": "watercolor"` (not a valid TattooStyle)
- WHEN `POST /api/v1/studios/:studioId/clients/:clientId/works` is called
- THEN response status is 400
- AND response body contains validation error for `style`

#### Scenario: estimatedSessions out of range

- GIVEN a body with `"estimatedSessions": 25` (max is 20)
- WHEN `POST /api/v1/studios/:studioId/clients/:clientId/works` is called
- THEN response status is 400

#### Scenario: Client not in studio

- GIVEN a valid JWT but `clientId` belongs to a different studio
- WHEN `POST /api/v1/studios/:studioId/clients/:clientId/works` is called
- THEN response status is 404

#### Scenario: Unauthenticated request

- GIVEN no Authorization header
- WHEN `POST /api/v1/studios/:studioId/clients/:clientId/works` is called
- THEN response status is 401

### Requirement: GET endpoint — list works by client

`GET /api/v1/studios/:studioId/clients/:clientId/works`

The endpoint MUST:
- Require a valid JWT Bearer token
- Require studio context validation
- Return HTTP 200 with array of works in `{ "data": TattooWork[] }`
- Return an empty array when no works exist — MUST NOT return 404

```yaml
    get:
      summary: List tattoo works for a client
      tags: [tattoo-works]
      security:
        - bearerAuth: []
      parameters:
        - name: studioId
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: clientId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: List of tattoo works
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/TattooWork'
        '401':
          description: Unauthorized
```

#### Scenario: Client has works

- GIVEN a valid JWT and a client with 2 works
- WHEN `GET /api/v1/studios/:studioId/clients/:clientId/works`
- THEN response status is 200
- AND `data` is an array with 2 elements

#### Scenario: Client has no works

- GIVEN a valid JWT and a client with 0 works
- WHEN `GET /api/v1/studios/:studioId/clients/:clientId/works`
- THEN response status is 200
- AND `data` is `[]`

---

## OpenAPI Schemas

```yaml
components:
  schemas:
    TattooWorkStatus:
      type: string
      enum: [draft, quoted, scheduled, in_progress, completed, cancelled]

    TattooStyle:
      type: string
      enum: [blackwork, realismo, japones, neotradicional, acuarela, geometrico, dotwork, otro]

    CreateTattooWorkDto:
      type: object
      required: [description]
      properties:
        description:
          type: string
          minLength: 1
          example: "Manga sleeve con dragón japonés"
        artistId:
          type: string
          format: uuid
          nullable: true
        bodyArea:
          type: string
          example: "Brazo completo"
        style:
          $ref: '#/components/schemas/TattooStyle'
        estimatedSessions:
          type: integer
          minimum: 1
          maximum: 20
          example: 4
        estimatedBudget:
          type: number
          format: float
          minimum: 0
          example: 45000
        notes:
          type: string
          example: "Cliente prefiere diseño oscuro"

    TattooWork:
      type: object
      properties:
        id:
          type: string
          format: uuid
        studioId:
          type: string
          format: uuid
        clientId:
          type: string
          format: uuid
        artistId:
          type: string
          format: uuid
          nullable: true
        description:
          type: string
        bodyArea:
          type: string
          nullable: true
        style:
          $ref: '#/components/schemas/TattooStyle'
          nullable: true
        estimatedSessions:
          type: integer
          nullable: true
        estimatedBudget:
          type: number
          nullable: true
        notes:
          type: string
          nullable: true
        status:
          $ref: '#/components/schemas/TattooWorkStatus'
        createdByUserId:
          type: string
          format: uuid
        createdAt:
          type: string
          format: date-time

    ValidationError:
      type: object
      properties:
        statusCode:
          type: integer
          example: 400
        message:
          type: array
          items:
            type: string
          example: ["description should not be empty"]
        error:
          type: string
          example: "Bad Request"

    NotFoundError:
      type: object
      properties:
        statusCode:
          type: integer
          example: 404
        message:
          type: string
          example: "Client with id \"uuid\" not found"
        error:
          type: string
          example: "Not Found"
```

---

## Layer Contracts

```
HTTP Request
    │
    ▼
TattooWorksController          [infrastructure]
  - Translates HTTP params → CreateTattooWorkInput / FindTattooWorksByClientInput
  - Injects createdByUserId from JWT (never from body)
  - Returns domain entity directly (NestJS serializes)
  - ZERO business logic here
    │
    ▼
CreateTattooWorkUseCase        [application]
  - Validates client belongs to studio → ClientNotFoundException
  - Resolves artistId (explicit or auto-assign) → ArtistProfileNotFoundException
  - Constructs TattooWork with status 'draft'
  - Delegates persistence to ITattooWorkRepository.save()
  - Returns TattooWork domain entity
    │
    ▼
ITattooWorkRepository          [domain port]
  - save(work): Promise<TattooWork>
  - findByClient(clientId, studioId): Promise<TattooWork[]>
  - findById(id): Promise<TattooWork | null>
    │
    ▼
MikroOrmTattooWorkRepository   [infrastructure — adapter]
  - Implements ITattooWorkRepository
  - Uses TattooWorkMapper for domain ↔ ORM translation
  - Table: tattoo_work
```

---

## Error Catalog

| Code | HTTP Status | Class | Trigger |
|---|---|---|---|
| `CLIENT_NOT_FOUND` | 404 | `ClientNotFoundException` | clientId doesn't exist or belongs to another studio |
| `ARTIST_PROFILE_NOT_FOUND` | 404 | `ArtistProfileNotFoundException` | artistId not found or belongs to another studio |
| `VALIDATION_ERROR` | 400 | NestJS `ValidationPipe` | DTO constraint violations |
| `UNAUTHORIZED` | 401 | `JwtGuard` | Missing or invalid JWT |

---

## Unit Test Scenarios — Backend

### CreateTattooWorkUseCase (already implemented in spec file)

| TC | Description | Expected |
|---|---|---|
| TC-1.1 | Minimal input (description only) | status = 'draft', artistId = undefined |
| TC-1.2 | studioId and clientId are persisted | Correct values in saved entity |
| TC-1.3 | Creator has no artist profile | artistId = undefined |
| TC-2.1 | Explicit artistId valid | artistId = provided value |
| TC-2.2 | Explicit artistId — findByUserId not called | No unnecessary repo call |
| TC-3.1 | Creator is artist in same studio | Auto-assigns artistId |
| TC-3.2 | Creator artist profile in different studio | artistId = undefined |
| TC-4.1 | Client belongs to different studio | Throws ClientNotFoundException |
| TC-4.2 | Client not found | Throws ClientNotFoundException |
| TC-4.3 | Client not found — correct HTTP type | Throws NotFoundException (404) |
| TC-4.4 | Client invalid — no persist | save() not called |
| TC-5.1 | artistId profile not found | Throws ArtistProfileNotFoundException |
| TC-5.2 | artistId in different studio | Throws ArtistProfileNotFoundException |
| TC-5.3 | artistId invalid — correct HTTP type | Throws NotFoundException (404) |
| TC-5.4 | artistId invalid — no persist | save() not called |

### FindTattooWorksByClientUseCase (MISSING — needs unit test file)

| TC | Description | Expected |
|---|---|---|
| TC-F-1 | Client with works | Returns array with correct studioId/clientId filter |
| TC-F-2 | Client with no works | Returns empty array |
| TC-F-3 | Delegates to repository findByClient | Correct params passed |
