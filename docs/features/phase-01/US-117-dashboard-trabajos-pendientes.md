# US-117 — Dashboard: Trabajos Pendientes con Datos Reales

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Frontend
> **Estimación:** 3 puntos (FE: 3)
> **Prioridad:** 🟡 Alta
> **Depende de:** US-116 (endpoint `GET /studios/:studioId/works` disponible), US-104 (estructura del dashboard existente)
> **Habilita:** Founder con visibilidad del pipeline desde el momento en que entra al panel

---

## Historia

**Como** founder del estudio,
**quiero** ver una sección "Trabajos pendientes" en el dashboard con los deals activos del estudio,
**para** tener visibilidad inmediata del pipeline de trabajo al entrar al panel sin tener que navegar a otra sección.

---

## Contexto de Producto

El dashboard (US-104) se construyó con secciones de mock data como paso previo a tener los módulos implementados. Con US-116 completada, el endpoint `GET /studios/:studioId/works?status=draft` retorna los deals reales del estudio.

Esta US agrega una nueva sección al dashboard que reemplaza la necesidad de ir a `/trabajos` para ver qué deals están pendientes de atención. Es una vista preview del pipeline — el listado completo vive en `/trabajos`.

No se requieren cambios en backend.

---

## Criterios de Aceptación

1. El dashboard muestra una nueva sección "Trabajos pendientes" ubicada después de "Clientes recientes".
2. La sección muestra hasta 5 TattooWorks en estado `draft` o `quoted`, ordenados por `createdAt DESC`.
3. Cada ítem muestra: nombre del cliente, descripción (truncada a 1 línea), `TattooWorkStatusBadge`, artista asignado (o "Sin asignar" si no tiene).
4. El nombre del cliente es clickeable y navega a `/clientes/:clientId`.
5. Si no hay trabajos pendientes, se muestra empty state: "No hay trabajos pendientes." + link "Registrar desde un cliente" que navega a `/clientes`.
6. Link al pie de la sección: "Ver todos los trabajos →" que navega a `/trabajos`.
7. Mientras se cargan los datos, se muestra skeleton de 3 filas (mismo pattern que US-115).
8. Los datos son reales — consume `useWorks(studioId, 'draft')` del hook creado en US-116.

---

## Tareas — Frontend

### Nueva sección en el dashboard: `PendingWorks`

```
site/src/features/dashboard/components/
└── pending-works.tsx         ← nuevo componente
```

### Componente `PendingWorks`

```tsx
// features/dashboard/components/pending-works.tsx
import { useWorks } from '@/features/works/hooks/use-works';

export function PendingWorks({ studioId }: { studioId: string }) {
  const { data: works, isLoading } = useWorks(studioId, 'draft');

  const pendingWorks = works
    ?.filter(w => w.status === 'draft' || w.status === 'quoted')
    .slice(0, 5) ?? [];

  if (isLoading) return <PendingWorksSkeleton />;

  return (
    <section>
      <header>
        <h2>Trabajos pendientes</h2>
        <Link to="/trabajos">Ver todos los trabajos →</Link>
      </header>

      {pendingWorks.length === 0 ? (
        <PendingWorksEmptyState />
      ) : (
        <ul>
          {pendingWorks.map(work => (
            <PendingWorkItem key={work.id} work={work} />
          ))}
        </ul>
      )}
    </section>
  );
}
```

### Skeleton

Reutilizar el mismo pattern de `animate-pulse` usado en US-115 (`recent-clients.tsx`):
- 3 filas con: avatar circular placeholder + dos líneas de texto + badge placeholder.

### Empty state

```tsx
<p className="text-zinc-500 text-sm">No hay trabajos pendientes.</p>
<Link to="/clientes" className="text-sm text-orange-400 hover:underline mt-1 inline-block">
  Registrar desde la ficha de un cliente
</Link>
```

### Ítem de la lista: `PendingWorkItem`

- Props: `{ work: TattooWorkWithClient }`
- Layout horizontal compacto:
  - Lado izquierdo: nombre del cliente (link a `/clientes/:clientId`) + descripción en 1 línea (truncada).
  - Lado derecho: `TattooWorkStatusBadge` + artista asignado (texto pequeño, "Sin asignar" si `artistId` es null).

### Integrar en `DashboardPage`

```tsx
// site/src/pages/dashboard.tsx

// Agregar después de <RecentClients studioId={studioId} />:
<PendingWorks studioId={studioId} />
```

Obtener `studioId` desde `useAuthStore` (mismo pattern que US-115).

---

## UX Writing

| Elemento | ✅ Usar |
|---|---|
| Título de sección | "Trabajos pendientes" |
| Link al pie | "Ver todos los trabajos →" |
| Empty state | "No hay trabajos pendientes." |
| CTA empty state | "Registrar desde la ficha de un cliente" |
| Artista no asignado | "Sin asignar" |

---

## Notas técnicas

- `useWorks` se crea en US-116. Esta US no debe crearlo — depende explícitamente de que US-116 esté implementada primero.
- El filtro en el componente (`draft` + `quoted`) se aplica client-side sobre el resultado del hook que consulta con `?status=draft`. Para incluir `quoted` sin hacer dos requests, se puede cambiar la llamada al hook para traer todos los activos y filtrar client-side, o hacer dos llamadas separadas. Decisión de implementación: una sola llamada sin filtro de status y filtrar client-side (`draft || quoted`) es la opción más simple y suficiente para 5 items.
- `TattooWorkStatusBadge` ya existe en `features/clients/components/` (US-108). Importar desde ahí.
- `TattooWorkWithClient` (con `clientName`) es el tipo que devuelve el endpoint de US-116. Importar el tipo desde `features/works/` o `types/`.
- No agregar paginación ni filtros en esta sección — es solo un preview. El listado completo vive en `/trabajos` (US-116).

---

## Definición de Terminado (DoD)

- [ ] La sección "Trabajos pendientes" aparece en el dashboard después de "Clientes recientes"
- [ ] Se muestran hasta 5 trabajos en estado `draft` o `quoted`, ordenados por `createdAt DESC`
- [ ] El nombre del cliente navega a `/clientes/:clientId`
- [ ] `TattooWorkStatusBadge` muestra el estado correcto ("Consulta" para `draft`, "Presupuestado" para `quoted`)
- [ ] Artista sin asignar muestra "Sin asignar"
- [ ] Skeleton visible durante la carga
- [ ] Empty state con CTA visible cuando no hay trabajos pendientes
- [ ] Link "Ver todos los trabajos →" navega a `/trabajos`
- [ ] Sin errores de TypeScript ni ESLint
- [ ] Validado en el navegador con deals reales en la DB local
- [ ] PR aprobado
