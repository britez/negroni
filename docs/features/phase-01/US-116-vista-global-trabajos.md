# US-116 — Vista Global de Trabajos (Sección "Trabajos" en el Menú)

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend · UX Writing
> **Estimación:** 8 puntos (BE: 3 · FE: 4 · UX: 1)
> **Prioridad:** 🟠 Alta
> **Depende de:** US-108 (entidad TattooWork + entorno de dominio existente)
> **Habilita:** US-117 (dashboard de trabajos pendientes consume este endpoint)

---

## Historia

**Como** founder del estudio,
**quiero** tener una sección "Trabajos" en el menú de navegación con el listado global de todos los deals del estudio,
**para** tener visibilidad del pipeline completo sin tener que entrar a la ficha de cada cliente.

---

## Contexto de Producto

US-108 implementó el alta del deal potencial desde la ficha del cliente. Los trabajos se crean y se consultan bajo la ruta `/studios/:studioId/clients/:clientId/works` — es decir, siempre en el contexto de un cliente específico.

Lo que falta es la vista transversal: el founder quiere ver todos los deals del estudio de un solo vistazo, sin saber de antemano qué cliente tiene deal activo. Esa vista de pipeline es la sección "Trabajos" del menú.

El artista ve solo sus propios trabajos asignados (misma restricción que en el CRM de clientes).

---

## Criterios de Aceptación

1. El sidebar incluye el ítem "Trabajos" con ícono, ruta `/trabajos`, habilitado (no "Próximamente").
2. La página `/trabajos` lista todos los TattooWorks del estudio con las columnas: cliente, descripción (truncada a 1 línea), status badge, artista asignado, fecha de alta.
3. El listado se puede filtrar por status: todos / `draft` / `quoted` / `scheduled` / `completed` / `cancelled`.
4. El filtro por defecto muestra todos los estados activos (excluye `completed` y `cancelled`).
5. El Founder ve todos los trabajos del estudio; el Artista ve solo los que tiene asignados.
6. Cada fila tiene link a la ficha del cliente (`/clientes/:id`) para acceso rápido al contexto completo.
7. Si no hay trabajos, se muestra un empty state con CTA "Ir a Clientes" que navega a `/clientes`.
8. El endpoint `GET /studios/:studioId/works` soporta query param `?status=draft|quoted|...` para filtrar.
9. El endpoint respeta el contexto del usuario: founder → todos, artista → solo los asignados al artista.

---

## Tareas — Backend

### Nuevo use case: `FindTattooWorksByStudioUseCase`

```
api/src/application/tattoo-works/use-cases/
└── find-tattoo-works-by-studio.use-case.ts   ← nuevo
```

- Input: `{ studioId: string; requesterId: string; requesterRole: 'founder' | 'artist'; artistProfileId?: string; status?: TattooWorkStatus }`
- Si `requesterRole === 'founder'` → buscar todos los TattooWorks del `studioId`, opcionalmente filtrados por `status`.
- Si `requesterRole === 'artist'` → buscar solo los TattooWorks donde `artistId === artistProfileId`.
- Devolver lista ordenada por `createdAt DESC`.

### Extender el Repository port

```ts
// domain/tattoo-works/tattoo-work.repository.port.ts
export interface ITattooWorkRepository {
  save(work: TattooWork): Promise<TattooWork>;
  findByClient(clientId: string, studioId: string): Promise<TattooWork[]>;
  findById(id: string): Promise<TattooWork | null>;
  // nuevo:
  findByStudio(studioId: string, filters?: { status?: TattooWorkStatus; artistId?: string }): Promise<TattooWork[]>;
}
```

### Extender el controlador

```ts
// infrastructure/tattoo-works/http/tattoo-works.controller.ts

// Agregar endpoint al nivel de estudio (no anidado bajo /clients/:clientId)
@Controller('studios/:studioId')
export class TattooWorksStudioController {
  @Get('works')
  findAll(
    @Param('studioId') studioId: string,
    @Query('status') status: TattooWorkStatus | undefined,
    @CurrentUser() user: JwtPayload,
  ) { ... }
}
```

> Considerar si conviene extender el controlador existente o crear uno separado para la ruta de nivel estudio. Ambas opciones son válidas — elegir la que resulte más limpia con el contexto de módulos actual.

### DTO de respuesta enriquecida

El endpoint de vista global debe incluir el nombre del cliente (join o lookup) para que el frontend no tenga que hacer N requests adicionales:

```ts
// Respuesta
{
  "data": [
    {
      "id": "uuid",
      "description": "Dragón japonés en el antebrazo",
      "status": "draft",
      "artistId": "uuid",
      "clientId": "uuid",
      "clientName": "Lucas Fernández",   // campo adicional vs endpoint por cliente
      "estimatedBudget": 45000,
      "estimatedSessions": 3,
      "createdAt": "2026-03-18T10:00:00Z"
    }
  ]
}
```

Para obtener `clientName`, hacer el join correspondiente desde el repositorio (JOIN con la tabla `client`) o resolverlo en el use case con un lookup al `IClientRepository`.

### Testing

- [ ] `FindTattooWorksByStudioUseCase`:
  - Founder sin filtro → devuelve todos los trabajos del estudio
  - Founder con `status=draft` → devuelve solo los en `draft`
  - Artista → devuelve solo los trabajos donde `artistId === artista.id`
  - Estudio sin trabajos → devuelve lista vacía

---

## Contrato de API

```
GET /api/v1/studios/:studioId/works
Authorization: Bearer <accessToken>
Query params: ?status=draft   (opcional — omitir para todos)

→ 200 OK
{
  "data": [
    {
      "id": "uuid",
      "description": "Dragón japonés en el antebrazo",
      "status": "draft",
      "artistId": "uuid-artista",
      "clientId": "uuid-cliente",
      "clientName": "Lucas Fernández",
      "estimatedBudget": 45000,
      "estimatedSessions": 3,
      "createdAt": "2026-03-18T10:00:00Z"
    }
  ]
}
```

---

## Tareas — Frontend

### Actualizar `NAV_ITEMS`

```ts
// site/src/utils/nav-items.ts

// Cambiar el ítem "Trabajos" (si existe como inactivo) o agregar nuevo:
{ label: 'Trabajos', icon: '✏️', href: '/trabajos', available: true, group: 'operaciones' }
```

Posición en el sidebar: entre "Clientes" y "Artistas" (orden de flujo operativo del negocio: cliente → trabajo → artista → turno).

### Nueva página: `WorksPage`

```
site/src/
├── features/
│   └── works/
│       ├── components/
│       │   ├── work-row.tsx                ← fila de la tabla de trabajos
│       │   ├── works-status-filter.tsx     ← tabs/select de filtro por status
│       │   └── works-empty-state.tsx       ← estado vacío
│       └── hooks/
│           └── use-works.ts               ← GET /studios/:studioId/works
└── pages/
    └── works-page.tsx                     ← nueva página
```

### Hook: `use-works.ts`

```ts
// site/src/features/works/hooks/use-works.ts
export function useWorks(studioId: string, status?: TattooWorkStatus | 'all') {
  return useQuery({
    queryKey: ['works', studioId, status],
    queryFn: () => api.get(`/studios/${studioId}/works`, { params: status !== 'all' ? { status } : {} }),
  });
}
```

### Tipos

Extender o reutilizar `TattooWork` de `site/src/types/client.ts` con el campo adicional:

```ts
export interface TattooWorkWithClient extends TattooWork {
  clientName: string;
}
```

### Componente `WorkRow`

- Props: `{ work: TattooWorkWithClient }`
- Columnas: nombre del cliente (link a `/clientes/:clientId`), descripción (truncada 1 línea), `TattooWorkStatusBadge`, artista asignado (nombre o "Sin asignar"), fecha relativa.
- Layout: tabla en desktop, card apilada en mobile.

### Componente `WorksStatusFilter`

- Tabs o select con opciones: "Activos" (default: draft + quoted) | "Consulta" | "Presupuestado" | "Agendado" | "Completado" | "Cancelado" | "Todos".
- Al cambiar el filtro → actualiza el query param de `useWorks`.

### Componente `WorksEmptyState`

```tsx
<p>No hay trabajos registrados.</p>
<Link to="/clientes">Ir a Clientes para registrar el primer trabajo</Link>
```

### Agregar ruta en `App.tsx`

```tsx
{ path: '/trabajos', element: <WorksPage /> }
```

Dentro del bloque de rutas protegidas (`AuthGuard → AppLayout`).

---

## Tareas — UX Writing

### Ítem de navegación

| Elemento | ✅ Usar |
|---|---|
| Label en sidebar | "Trabajos" |
| Tooltip (hover en mobile o sidebar colapsado) | "Todos los trabajos del estudio" |

### Página de trabajos

| Elemento | ✅ Usar |
|---|---|
| Título de página | "Trabajos" |
| Subtítulo | "El pipeline de trabajos de tu estudio." |
| Filtro default label | "Activos" |
| Empty state (sin trabajos) | "No hay trabajos registrados todavía. Registrá el primero desde la ficha de un cliente." |
| CTA del empty state | "Ir a Clientes" |
| Columna artista sin asignar | "Sin asignar" |

---

## Notas técnicas

- El endpoint `GET /studios/:studioId/works` es nuevo y distinto del `GET /studios/:studioId/clients/:clientId/works` existente (US-108). Coexisten.
- `clientName` se resuelve en backend para evitar N+1 en el frontend. El approach recomendado es un JOIN en el repositorio. Si el repositorio de tattoo-works no tiene acceso directo a la tabla `client`, resolverlo en el use case via `IClientRepository.findById` con un map.
- El filtro de "Activos" (default) incluye `draft` y `quoted`. No incluye `scheduled`, `in_progress`, `completed` ni `cancelled` — esos son estados que tienen su propio contexto en la agenda (Fase 2). El PO puede ajustar esta definición de "activo" en la US-117 si el dashboard lo requiere diferente.
- `TattooWorkStatusBadge` ya existe en `features/clients/components/` (US-108). Reutilizar sin mover — si se necesita en múltiples features, moverlo a `components/ui/` en una refactor posterior.

---

## Definición de Terminado (DoD)

- [ ] `GET /api/v1/studios/:studioId/works` retorna todos los TattooWorks del estudio con `clientName`
- [ ] El filtro `?status=` funciona correctamente en el endpoint
- [ ] El Artista solo ve sus trabajos asignados; el Founder ve todos
- [ ] Tests de `FindTattooWorksByStudioUseCase` pasan en CI
- [ ] El ítem "Trabajos" aparece en el sidebar habilitado (no "Próximamente")
- [ ] La ruta `/trabajos` carga la `WorksPage` correctamente
- [ ] La lista muestra nombre del cliente como link a `/clientes/:id`
- [ ] El filtro de status funciona en la UI sin recargar la página
- [ ] Empty state con CTA visible cuando no hay trabajos
- [ ] Skeleton visible durante la carga
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
