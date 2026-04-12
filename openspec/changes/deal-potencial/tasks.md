# Tasks: deal-potencial (US-108 — Registrar Deal Potencial)

> Orden de ejecución: adentro → afuera.
> Cada tarea es completable en una sesión única.
> Las referencias a TCs son los escenarios del spec.

---

## Fase 1 — Tipos y dominio frontend

- [x] 1.1 Agregar a `site/src/types/client.ts` los tipos `TattooWorkStatus` (string union: `draft | quoted | scheduled | in_progress | completed | cancelled`), `TattooStyle` (string union: `blackwork | realismo | japones | neotradicional | acuarela | geometrico | dotwork | otro`) y la interfaz `TattooWork` con todos sus campos (`id`, `studioId`, `clientId`, `artistId?`, `description`, `bodyArea?`, `style?`, `estimatedSessions?`, `estimatedBudget?`, `notes?`, `status`, `createdByUserId`, `createdAt`). Criterio de done: TypeScript compila sin errores con un objeto mock tipado como `TattooWork`.

---

## Fase 2 — Schema de validación frontend

- [x] 2.1 Agregar `createTattooWorkSchema` a `site/src/features/clients/schemas.ts` con las reglas: `description: z.string().min(5, 'Describí el trabajo (mín. 5 caracteres)')`, `bodyArea?: z.string().optional()`, `style?: z.enum([...TattooStyle values]).optional()`, `estimatedSessions?: z.number().int().min(1).max(20).optional()`, `estimatedBudget?: z.number().min(0).optional()`, `artistId?: z.string().uuid().optional()`, `notes?: z.string().optional()`. Exportar también `CreateTattooWorkFormValues = z.infer<typeof createTattooWorkSchema>`. Criterio de done: TCs UI-14 y UI-15 pasan (description corta y style inválido fallan con mensajes correctos).

---

## Fase 3 — Test unitario backend (FindTattooWorksByClientUseCase)

- [x] 3.1 Crear `api/src/application/tattoo-works/use-cases/find-tattoo-works-by-client.use-case.spec.ts` con los tres TCs del spec: TC-F-1 (cliente con obras retorna array con studioId/clientId correctos), TC-F-2 (cliente sin obras retorna `[]`), TC-F-3 (delega a `tattooWorkRepository.findByClient` con los parámetros correctos). Usar el mismo patrón de mock con `jest.fn()` que `create-tattoo-work.use-case.spec.ts`. Criterio de done: `jest find-tattoo-works-by-client` pasa los 3 TCs en verde.

---

## Fase 4 — Hooks frontend

- [x] 4.1 Crear `site/src/features/clients/hooks/use-tattoo-works.ts`: hook que acepta `{ studioId: string, clientId: string }`, usa `useQuery` con `queryKey: ['tattoo-works', clientId]`, llama `GET /studios/:studioId/clients/:clientId/works`, retorna `TattooWork[]` desde `response.data.data`, deshabilitado cuando `studioId` o `clientId` son falsy. Criterio de done: TCs UI-1 y UI-2 pasan.

- [x] 4.2 Crear `site/src/features/clients/hooks/use-create-tattoo-work.ts`: hook que acepta `{ studioId: string, clientId: string, onSuccess?: () => void }`, usa `useMutation` para `POST /studios/:studioId/clients/:clientId/works`, en éxito invalida `['tattoo-works', clientId]` y llama `onSuccess?.()`, parsea errores siguiendo el mismo patrón de `useCreateClient` (`parseCreateTattooWorkError` con tipo `'server'`), retorna `{ mutate, isPending, error }`. Criterio de done: TCs UI-3 y UI-4 pasan.

- [x] 4.3 Crear `site/src/features/clients/hooks/use-client-detail.ts`: hook que acepta `clientId: string` y `studioId: string`, obtiene el cliente seleccionando desde la query cache de `['clients', studioId]` (sin nueva petición HTTP — no existe endpoint GET por ID). Retorna `{ client: Client | undefined, isLoading: boolean }`. Criterio de done: renderiza cliente sin petición adicional cuando la cache ya tiene datos.

---

## Fase 5 — Componentes frontend

- [x] 5.1 Crear `site/src/features/clients/components/tattoo-work-status-badge.tsx`: acepta `{ status: TattooWorkStatus }`, renderiza badge con label y color según la tabla del spec (draft→"Consulta"/zinc, quoted→"Presupuestado"/azul, scheduled→"Turno agendado"/amarillo, in_progress→"En proceso"/violeta, completed→"Terminado"/emerald, cancelled→"Cancelado"/rojo). Criterio de done: TC UI-5 pasa (todos los 6 status renderizan su label correcto).

- [x] 5.2 Crear `site/src/features/clients/components/tattoo-work-card.tsx`: acepta `{ work: TattooWork }`, muestra description (truncada a 2 líneas), `TattooWorkStatusBadge`, bodyArea y style (solo si presentes), estimatedBudget formateado con separador de miles en ARS (`Intl.NumberFormat('es-AR')`), estimatedSessions, createdAt. NO muestra `notes`. Criterio de done: TCs UI-10 (budget formateado) y renders sin crash con campos mínimos y con todos los campos.

- [x] 5.3 Crear `site/src/features/clients/components/tattoo-works-empty-state.tsx`: acepta `{ onRegister: () => void }`, muestra el mensaje "Este cliente todavía no tiene trabajos registrados" y un botón "Registrar el primer trabajo" que llama `onRegister`. Criterio de done: TC UI-9 pasa (click dispara onRegister una vez).

- [x] 5.4 Crear `site/src/features/clients/components/tattoo-work-form.tsx`: formulario con React Hook Form + `zodResolver(createTattooWorkSchema)`. Campos: `description` (textarea con `autoFocus`), `bodyArea` (text), `style` (select con enum TattooStyle), `estimatedSessions` (number), `estimatedBudget` (number), `notes` (textarea, siempre visible). Campo `artistId` (select) visible SOLO cuando prop `showArtistSelector = true`. Props: `isPending`, `apiError`, `onSubmit`, `onCancel`. UX: título "Registrar trabajo", subtitle "Capturá la idea del cliente antes de que se enfríe. Podés completar los detalles después.", label description "¿Qué quiere tatuar?", hint de notes "Solo el equipo del estudio puede ver esto.", CTA "Registrar trabajo". Cuando `isPending = true`, todos los inputs y el submit quedan disabled. Criterio de done: TCs UI-6 (submit válido llama onSubmit), UI-7 (description corta bloquea), UI-8 (isPending deshabilita todo) pasan.

---

## Fase 6 — Página

- [x] 6.1 Crear `site/src/pages/client-detail-page.tsx`: lee `:id` de la URL con `useParams()`, obtiene `studioId` desde `useAuth().user?.studioId`, usa `useClientDetail(id, studioId)` para datos del cliente y `useTattooWorks({ studioId, clientId: id })` para obras. Muestra `<Spinner />` mientras carga. Header del cliente: `fullName`, `email`, `phone`, `tags`, `LinkedAccountBadge`. Sección "Trabajos": lista de `TattooWorkCard` si hay obras, `TattooWorksEmptyState` si no hay. Botón "Nuevo trabajo" que abre modal inline con `TattooWorkForm`. Al submit llama `useCreateTattooWork.mutate(dto)`. En éxito: cierra modal + muestra toast "Trabajo registrado. Cuando estén listos, agendá el primer turno desde la ficha del cliente." (auto-dismiss 3s, mismo patrón que `ClientsPage`). `showArtistSelector` se pasa como `user?.role !== 'artist'` — founders y admins ven el selector, artistas no. Criterio de done: TCs UI-12 y UI-13 pasan (0 obras → EmptyState, 2 obras → 2 cards).

---

## Fase 7 — Router y navegación

- [x] 7.1 Registrar ruta `/clientes/:id` en `site/src/App.tsx` dentro del bloque `AuthGuard requireAuth={true}` → `AppLayout`, inmediatamente después de la ruta `/clientes`. Importar `ClientDetailPage` desde `@/pages/client-detail-page`. Criterio de done: navegar a `/clientes/any-uuid` renderiza `ClientDetailPage` sin 404.

- [x] 7.2 Modificar `site/src/features/clients/components/client-card.tsx`: envolver el contenido del `<article>` con un `<Link to={`/clientes/${client.id}`}>` de react-router-dom, o usar `onClick` con `useNavigate`. Mantener el aria-label existente. Criterio de done: TC UI-11 pasa (click en ClientCard navega a `/clientes/:id`).

---

## Fase 8 — Barrel exports

- [x] 8.1 Actualizar `site/src/features/clients/index.ts` agregando los exports de los nuevos hooks y componentes: `useTattooWorks`, `useCreateTattooWork`, `useClientDetail`, `TattooWorkStatusBadge`, `TattooWorkCard`, `TattooWorkForm`, `TattooWorksEmptyState`, y los tipos `TattooWorkStatus`, `TattooStyle`, `TattooWork`, `CreateTattooWorkFormValues`. Criterio de done: `ClientDetailPage` puede importar todo desde `@/features/clients` sin paths directos.

---

## Fase 9 — Tests

- [x] 9.1 Crear tests para `use-tattoo-works.ts` en `site/src/features/clients/hooks/use-tattoo-works.test.tsx`: TC UI-1 (fetch retorna 2 obras, `data.length === 2`) y TC UI-2 (studioId vacío → sin request). Usar `renderWithProviders` + MSW como en `use-clients.test.tsx`.

- [x] 9.2 Crear tests para `use-create-tattoo-work.ts` en `site/src/features/clients/hooks/use-create-tattoo-work.test.tsx`: TC UI-3 (mutación exitosa → `invalidateQueries` + `onSuccess` llamados) y TC UI-4 (error 500 → `error.type === 'server'`).

- [x] 9.3 Crear tests para `tattoo-work-status-badge.tsx` en `site/src/features/clients/components/tattoo-work-status-badge.test.tsx`: TC UI-5 (los 6 status renderizan su label correcto sin crash).

- [x] 9.4 Crear tests para `tattoo-work-form.tsx` en `site/src/features/clients/components/tattoo-work-form.test.tsx`: TC UI-6 (submit válido), TC UI-7 (description corta bloquea + muestra error), TC UI-8 (isPending deshabilita todos los inputs). Usar `renderWithProviders`.

- [x] 9.5 Crear tests para `tattoo-works-empty-state.tsx` en `site/src/features/clients/components/tattoo-works-empty-state.test.tsx`: TC UI-9 (click en CTA llama onRegister).

- [x] 9.6 Crear tests para `tattoo-work-card.tsx` en `site/src/features/clients/components/tattoo-work-card.test.tsx`: TC UI-10 (estimatedBudget 45000 formateado con separador). Verificar render sin crash con campos mínimos.

- [x] 9.7 Crear `site/src/pages/client-detail-page.test.tsx`: TC UI-12 (0 obras → EmptyState visible, ningún TattooWorkCard) y TC UI-13 (2 obras → 2 TattooWorkCard, EmptyState no presente). Mockear `useTattooWorks` y `useClientDetail`.

- [x] 9.8 Actualizar `site/src/features/clients/components/client-card.test.tsx`: agregar TC UI-11 (click en ClientCard llama `navigate('/clientes/:id')` con el id correcto). Mockear `useNavigate` o usar `MemoryRouter` y verificar navegación.

- [x] 9.9 Agregar tests de schema en el archivo de tests de schemas (o en `client-detail-page.test.tsx` si no hay archivo dedicado): TC UI-14 (`description = "Hi"` falla con mensaje "Describí el trabajo (mín. 5 caracteres)") y TC UI-15 (`style = "watercolor"` falla).

---

## Resumen

| Fase | Tareas | Foco |
|---|---|---|
| 1 | 1 | Tipos TypeScript (TattooWork, TattooWorkStatus, TattooStyle) |
| 2 | 1 | Schema Zod (createTattooWorkSchema) |
| 3 | 1 | Test unitario backend (FindTattooWorksByClientUseCase) |
| 4 | 3 | Hooks frontend (useTattooWorks, useCreateTattooWork, useClientDetail) |
| 5 | 4 | Componentes (Badge, Card, EmptyState, Form) |
| 6 | 1 | ClientDetailPage |
| 7 | 2 | Router + ClientCard navegación |
| 8 | 1 | Barrel exports |
| 9 | 9 | Tests (frontend + backend) |
| **Total** | **23** | |

---

## Nota de implementación — useClientDetail

No existe endpoint `GET /studios/:studioId/clients/:clientId` en el backend. La `ClientDetailPage` obtiene datos del cliente desde la query cache de `['clients', studioId]` ya populada por `useClients`. Si la cache está vacía (acceso directo por URL), puede ser necesario disparar `useClients` de fondo. Documentar este comportamiento en el hook.
