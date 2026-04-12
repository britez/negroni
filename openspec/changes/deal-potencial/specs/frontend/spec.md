# Frontend Specification — deal-potencial (US-108)

> Change: deal-potencial
> Domain: frontend / clients feature extension
> Type: New (extends existing `features/clients` from US-107)
> US Origin: US-108 — Registrar Deal Potencial

---

## Purpose

Extend the `features/clients` feature with tattoo-work types, schemas, hooks, and
components. Add a `ClientDetailPage` at `/clientes/:id` that shows client data and
their works. Update `ClientCard` to navigate to the detail page.

---

## Types

### Requirement: TattooWork types added to client.ts

The system MUST add `TattooWorkStatus`, `TattooStyle`, and `TattooWork` types to
`site/src/types/client.ts`. These types MUST match the backend domain model exactly.

`TattooWork` MUST include: `id`, `studioId`, `clientId`, `artistId` (optional),
`description`, `bodyArea` (optional), `style` (optional), `estimatedSessions` (optional),
`estimatedBudget` (optional), `notes` (optional), `status`, `createdByUserId`, `createdAt`.

Note: `updatedAt` is intentionally absent from the API response shape — the backend
GET response does not include it.

#### Scenario: TattooWork type shape

- GIVEN the API returns a TattooWork JSON object
- WHEN it is assigned to `TattooWork` type
- THEN all required fields type-check correctly
- AND optional fields accept `undefined`

---

## Schema Validation

### Requirement: createTattooWorkSchema added to schemas.ts

The system MUST add `createTattooWorkSchema` to `site/src/features/clients/schemas.ts`.

Rules:
- `description`: MUST be `z.string().min(5)` with message "Describí el trabajo (mín. 5 caracteres)"
- `bodyArea`: SHOULD be optional string
- `style`: SHOULD be optional enum of TattooStyle values
- `estimatedSessions`: SHOULD be optional integer, min 1, max 20
- `estimatedBudget`: SHOULD be optional number, min 0
- `artistId`: SHOULD be optional UUID string
- `notes`: SHOULD be optional string

#### Scenario: Valid form values pass schema

- GIVEN `{ description: "Dragon sleeve", style: "japones", estimatedSessions: 3 }`
- WHEN validated with `createTattooWorkSchema.safeParse`
- THEN `success = true`

#### Scenario: description too short

- GIVEN `{ description: "Hi" }` (less than 5 chars)
- WHEN validated with `createTattooWorkSchema.safeParse`
- THEN `success = false`
- AND error path is `["description"]`
- AND error message is "Describí el trabajo (mín. 5 caracteres)"

#### Scenario: Invalid style value

- GIVEN `{ description: "Dragon sleeve", style: "watercolor" }`
- WHEN validated with `createTattooWorkSchema.safeParse`
- THEN `success = false`
- AND error path is `["style"]`

#### Scenario: estimatedSessions above max

- GIVEN `{ description: "Dragon sleeve", estimatedSessions: 25 }`
- WHEN validated with `createTattooWorkSchema.safeParse`
- THEN `success = false`

---

## Hooks

### Requirement: useTattooWorks hook — GET list

`site/src/features/clients/hooks/use-tattoo-works.ts`

The hook MUST:
- Accept `{ studioId: string, clientId: string }`
- Use `useQuery` with `queryKey: ['tattoo-works', clientId]`
- Call `GET /studios/:studioId/clients/:clientId/works`
- Return `TattooWork[]` from `response.data.data`
- Be disabled when `studioId` or `clientId` are falsy

#### Scenario: Successful fetch

- GIVEN valid `studioId` and `clientId`
- WHEN the hook mounts
- THEN `GET /studios/:studioId/clients/:clientId/works` is called once
- AND `data` contains the array of works

#### Scenario: Disabled when no clientId

- GIVEN `clientId = ""`
- WHEN the hook mounts
- THEN no HTTP request is made

### Requirement: useCreateTattooWork hook — POST mutation

`site/src/features/clients/hooks/use-create-tattoo-work.ts`

The hook MUST:
- Accept `{ studioId: string, clientId: string, onSuccess?: () => void }`
- Use `useMutation` to call `POST /studios/:studioId/clients/:clientId/works`
- On success: invalidate `['tattoo-works', clientId]` query cache
- On success: call `onSuccess()` callback if provided
- Return `{ mutate, isPending, error }`

The hook SHOULD parse API errors similarly to `useCreateClient`:
- Server errors → `{ type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }`

#### Scenario: Successful mutation

- GIVEN a valid DTO with `description`
- WHEN `mutate(dto)` is called
- THEN `POST /studios/:studioId/clients/:clientId/works` is called
- AND on success, `queryClient.invalidateQueries` is called with `['tattoo-works', clientId]`
- AND `onSuccess()` is called

#### Scenario: Server error

- GIVEN the API returns a 500 error
- WHEN `mutate(dto)` is called
- THEN `error` has type `'server'` and a user-friendly message

---

## Components

### Requirement: TattooWorkStatusBadge

`site/src/features/clients/components/tattoo-work-status-badge.tsx`

The component MUST:
- Accept `{ status: TattooWorkStatus }`
- Render a styled badge with the correct label and color for each status
- Map statuses as follows:

| Status | Label | Color |
|---|---|---|
| `draft` | "Consulta" | gris (zinc) |
| `quoted` | "Presupuestado" | azul |
| `scheduled` | "Turno agendado" | amarillo |
| `in_progress` | "En proceso" | violeta |
| `completed` | "Terminado" | verde (emerald) |
| `cancelled` | "Cancelado" | rojo |

#### Scenario: draft status renders correctly

- GIVEN `status = "draft"`
- WHEN `TattooWorkStatusBadge` renders
- THEN the visible text is "Consulta"

#### Scenario: completed status renders correctly

- GIVEN `status = "completed"`
- WHEN `TattooWorkStatusBadge` renders
- THEN the visible text is "Terminado"

#### Scenario: All status values render without crash

- GIVEN each of the 6 valid status values
- WHEN `TattooWorkStatusBadge` renders each one
- THEN no component throws
- AND each renders its correct label

### Requirement: TattooWorkCard

`site/src/features/clients/components/tattoo-work-card.tsx`

The component MUST:
- Accept `{ work: TattooWork }`
- Display: description (truncated to 2 lines), `TattooWorkStatusBadge`, bodyArea (if present),
  style (if present), estimatedBudget (formatted with thousands separator in ARS), estimatedSessions, createdAt
- NOT display `notes` (internal, hidden from card view)

#### Scenario: Renders work with all fields

- GIVEN a `TattooWork` with all optional fields populated
- WHEN `TattooWorkCard` renders
- THEN description, status badge, bodyArea, style, budget, sessions, and date are visible

#### Scenario: Renders work with only required fields

- GIVEN a `TattooWork` with only `description`, `status`, `createdAt`
- WHEN `TattooWorkCard` renders
- THEN the card renders without crash
- AND no empty chip placeholders for bodyArea/style appear

#### Scenario: estimatedBudget formatted as ARS

- GIVEN `estimatedBudget = 45000`
- WHEN `TattooWorkCard` renders
- THEN the displayed text contains a thousands-separated representation (e.g., "45.000")

### Requirement: TattooWorkForm

`site/src/features/clients/components/tattoo-work-form.tsx`

The component MUST:
- Use React Hook Form with `zodResolver(createTattooWorkSchema)`
- Have `description` field (textarea) with `autoFocus`
- Have `bodyArea` field (text input)
- Have `style` field (select with TattooStyle enum options)
- Have `estimatedSessions` field (number input)
- Have `estimatedBudget` field (number input)
- Have `notes` field (textarea) — always visible for any role
- Have `artistId` field (select) visible ONLY when `showArtistSelector = true`
- Accept `isPending`, `apiError`, `onSubmit`, `onCancel` props
- Show inline validation errors for `description`
- Disable all inputs and the submit button when `isPending = true`

UX Writing (from US-108):
- Title: "Registrar trabajo"
- Subtitle: "Capturá la idea del cliente antes de que se enfríe. Podés completar los detalles después."
- description label: "¿Qué quiere tatuar?"
- Submit CTA: "Registrar trabajo"
- notes hint: "Solo el equipo del estudio puede ver esto. El cliente no puede ver estas notas."

#### Scenario: Submit with valid data

- GIVEN the form is rendered and `description` is filled with 5+ chars
- WHEN the submit button is clicked
- THEN `onSubmit` is called with the form values

#### Scenario: Submit blocked with short description

- GIVEN `description` is "Hi" (< 5 chars)
- WHEN the submit button is clicked
- THEN `onSubmit` is NOT called
- AND a validation error message is visible

#### Scenario: Form disabled while pending

- GIVEN `isPending = true`
- WHEN the form renders
- THEN all inputs are `disabled`
- AND the submit button is disabled

#### Scenario: artistId field hidden by default

- GIVEN `showArtistSelector` is not provided or is `false`
- WHEN the form renders
- THEN no artist selector is visible

### Requirement: TattooWorksEmptyState

`site/src/features/clients/components/tattoo-works-empty-state.tsx`

The component MUST:
- Render the message: "Este cliente todavía no tiene trabajos registrados"
- Render a CTA button: "Registrar el primer trabajo"
- Accept `onRegister: () => void` prop
- Call `onRegister` when the CTA is clicked

#### Scenario: CTA triggers onRegister

- GIVEN `TattooWorksEmptyState` is rendered with `onRegister` callback
- WHEN the CTA button is clicked
- THEN `onRegister` is called once

---

## Pages

### Requirement: ClientDetailPage at /clientes/:id

`site/src/pages/client-detail-page.tsx`

The page MUST:
- Read `:id` param from the URL
- Fetch client data (reuse existing client query or fetch by ID)
- Fetch `TattooWork[]` via `useTattooWorks({ studioId, clientId: id })`
- Show a loading state while data is loading
- Render client header: `fullName`, `email`, `phone`, `tags`, `LinkedAccountBadge`
- Render a "Trabajos" section with:
  - List of `TattooWorkCard` when works exist
  - `TattooWorksEmptyState` when no works exist
- Render a "Nuevo trabajo" button that opens a modal with `TattooWorkForm`
- On form submit call `useCreateTattooWork.mutate(dto)`
- On mutation success: close modal, show success toast "Trabajo registrado. Cuando estén listos, agendá el primer turno desde la ficha del cliente."

#### Scenario: Page loads with no works

- GIVEN a client with 0 works
- WHEN `ClientDetailPage` renders at `/clientes/:id`
- THEN client header is visible
- AND `TattooWorksEmptyState` is rendered
- AND no `TattooWorkCard` is rendered

#### Scenario: Page loads with works

- GIVEN a client with 2 works
- WHEN `ClientDetailPage` renders at `/clientes/:id`
- THEN 2 `TattooWorkCard` components are rendered
- AND `TattooWorksEmptyState` is NOT rendered

#### Scenario: New work registered

- GIVEN the modal is open with a valid form
- WHEN the form is submitted
- THEN `useCreateTattooWork.mutate` is called
- AND on success the modal closes
- AND the success toast is shown
- AND the works list updates without full page reload

---

## Routing

### Requirement: /clientes/:id route registered

The route `/clientes/:id` MUST be registered in the React Router config in `App.tsx`
and render `ClientDetailPage`. The route MUST be nested within the authenticated
`AppLayout` (same as `/clientes`).

#### Scenario: Navigate to /clientes/:id

- GIVEN a valid client UUID as `:id`
- WHEN the user navigates to `/clientes/some-uuid`
- THEN `ClientDetailPage` renders

### Requirement: ClientCard navigates to /clientes/:id

`ClientCard` MUST wrap its content with a navigable element (e.g., `Link` from
`react-router-dom` or `onClick` calling `navigate`) that routes to `/clientes/:id`
when the card is clicked or activated.

#### Scenario: Click on ClientCard navigates

- GIVEN `ClientCard` is rendered with a client
- WHEN the card is clicked
- THEN the router navigates to `/clientes/:id`

---

## Integration Test Scenarios — Frontend

| TC | Component/Hook | Scenario | Expected |
|---|---|---|---|
| TC-UI-1 | `useTattooWorks` | Fetch returns 2 works | data.length = 2 |
| TC-UI-2 | `useTattooWorks` | studioId empty | No request made |
| TC-UI-3 | `useCreateTattooWork` | Mutation success | invalidateQueries + onSuccess called |
| TC-UI-4 | `useCreateTattooWork` | Server 500 | error.type = 'server' |
| TC-UI-5 | `TattooWorkStatusBadge` | Each of 6 statuses | Correct label rendered |
| TC-UI-6 | `TattooWorkForm` | Submit with valid data | onSubmit called |
| TC-UI-7 | `TattooWorkForm` | description < 5 chars | onSubmit NOT called, error shown |
| TC-UI-8 | `TattooWorkForm` | isPending = true | All inputs disabled |
| TC-UI-9 | `TattooWorksEmptyState` | CTA click | onRegister called |
| TC-UI-10 | `TattooWorkCard` | estimatedBudget = 45000 | Formatted with separator |
| TC-UI-11 | `ClientCard` | Click | navigate('/clientes/:id') called |
| TC-UI-12 | `ClientDetailPage` | 0 works | EmptyState shown, no cards |
| TC-UI-13 | `ClientDetailPage` | 2 works | 2 cards shown, no empty state |
| TC-UI-14 | `createTattooWorkSchema` | description = "Hi" | Fails with correct message |
| TC-UI-15 | `createTattooWorkSchema` | style = "watercolor" | Fails |
