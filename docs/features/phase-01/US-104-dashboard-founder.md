# US-104 — Dashboard del Founder (Vista Principal)

**Fase:** 1 — Setup & Fundaciones  
**Módulo:** `site` — `features/dashboard`  
**Disciplina:** Frontend  
**Prioridad:** 🔴 Crítica  
**Estimación:** 5 puntos  
**Depende de:** US-103 (AppLayout con sidebar y header)

---

## Historia de Usuario

> **Como** founder autenticado en Negroni,  
> **quiero** ver un resumen del estado de mi estudio al ingresar al panel,  
> **para** entender de un vistazo cómo va el negocio hoy y tener accesos rápidos a las acciones más frecuentes.

---

## Contexto

El dashboard es la primera pantalla que ve el founder después de iniciar sesión. En esta fase **no hay API de métricas implementada**, por lo que todas las secciones se construyen con **datos mock estáticos**. El objetivo es definir la estructura visual, la jerarquía de información y los componentes reutilizables que en Fase 2 se conectarán a datos reales.

El dashboard tiene que comunicarle al founder tres cosas en segundos:
1. **¿Cómo va el negocio hoy?** — métricas clave del día/semana
2. **¿Qué pasa próximamente?** — turnos del día
3. **¿Qué necesita atención?** — acciones pendientes o alertas

---

## Criterios de Aceptación

### Sección 1 — Saludo y contexto temporal

- [ ] Saludo personalizado según la hora del día:
  - 6:00 – 12:00 → `"Buenos días, {firstName} 👋"`
  - 12:00 – 19:00 → `"Buenas tardes, {firstName} 👋"`
  - 19:00 – 6:00 → `"Buenas noches, {firstName} 👋"`
- [ ] Subtítulo con fecha actual: `"Lunes 9 de marzo · Ink & Soul Tattoo"` (nombre del estudio desde el store)

  > **Nota UX Writing:** se eliminan "Hoy es" y el prefijo "Estudio:". El contexto de que es hoy es obvio (estamos en el panel), y el nombre del estudio no necesita etiqueta — el usuario sabe cuál es su estudio.
- [ ] `firstName` se extrae del primer token de `user.fullName`

### Sección 2 — KPI Cards (métricas del día)

4 cards horizontales en la parte superior, con datos mock:

| Card | Métrica | Valor mock | Tendencia mock |
|---|---|---|---|
| 💰 | Ingresos hoy | `$45.000` | `+12% vs ayer` (verde) |
| 🗓️ | Turnos hoy | `6 turnos` | `3 completados, 3 pendientes` |
| 👤 | Clientes nuevos | `4 clientes` | `+2 vs semana pasada` (verde) |
| 🎨 | Artistas activos | `3 artistas` | sin tendencia |

- [ ] Layout: 2 columnas en mobile, 4 en desktop
- [ ] Cada card tiene: ícono, label de la métrica, valor principal (grande), texto de tendencia/subtítulo
- [ ] La tendencia positiva se muestra en verde (`text-emerald-400`), negativa en rojo (`text-red-400`), neutral en zinc
- [ ] Los valores son strings formateados en ARS con separador de miles cuando aplica
- [ ] Las cards tienen `cursor-default` — no son clickeables en esta fase

### Sección 3 — Próximos turnos del día

Lista de los próximos turnos con datos mock, ordenados cronológicamente:

- [ ] Título de sección: `"Turnos de hoy"`
- [ ] Mostrar hasta 5 turnos — si hay más, mostrar link `"Ver todos los turnos →"` (placeholder, ruta `/dashboard/agenda`)
- [ ] Cada ítem de turno muestra:
  - Hora del turno (`10:00`, `11:30`, etc.)
  - Nombre del cliente
  - Nombre del artista asignado
  - Duración estimada (`2 hs`)
  - Badge de estado: `Pendiente` (zinc), `Confirmado` (azul), `En curso` (naranja), `Completado` (verde), `Cancelado` (rojo)
- [ ] Datos mock (5 turnos con distintos estados):
  ```
  10:00 · Lucas Fernández · con Rodrigo Cáceres · 2 hs · Confirmado
  11:30 · Ana Rodríguez   · con Valentina Torres · 3 hs · En curso
  14:00 · Matías Gómez    · con Rodrigo Cáceres · 1.5 hs · Pendiente
  16:00 · Sofía Martínez  · con Laura Méndez · 2 hs · Pendiente
  18:00 · Diego López     · con Valentina Torres · 2 hs · Confirmado
  ```
- [ ] Si no hay turnos: estado vacío con ilustración/ícono y texto `"No tenés turnos para hoy. ¡Buen día!"` 

  > **Nota UX Writing:** el estado vacío es una oportunidad para sonar humanos, no un aviso de sistema. Se usa tuteo y se agrega un pequeño gesto de calidez.
- [ ] Layout de la lista: tabla en desktop, cards apiladas en mobile

### Sección 4 — Accesos rápidos

Grid de acciones frecuentes que el founder realiza habitualmente:

- [ ] Título: `"Acciones rápidas"`
- [ ] 4 cards de acción (2x2 en mobile, 4 en línea en desktop):
  - `+ Nuevo turno` → placeholder, ruta `/dashboard/agenda/nuevo`
  - `+ Nuevo cliente` → placeholder, ruta `/dashboard/clientes/nuevo`
  - `+ Invitar artista` → placeholder, ruta `/dashboard/artistas/invitar`
  - `📊 Ver reportes` → placeholder, ruta `/dashboard/reportes`
- [ ] Cada card tiene: ícono grande, label, y estado visual de "Próximamente" (badge + opacidad) excepto si la ruta existe
- [ ] Las cards de "Próximamente" tienen `cursor-not-allowed` y no navegan al hacer click

### Sección 5 — Últimos clientes (semana)

- [ ] Título: `"Clientes recientes"`
- [ ] Lista de los últimos 3 clientes con datos mock:
  - Avatar con iniciales (componente `UserAvatar` de US-103)
  - Nombre del cliente
  - Fecha del último turno (`"hace 2 días"`)
  - Clasificación: `Nuevo` (badge azul), `Recurrente` (badge verde), `VIP` (badge dorado)
- [ ] Link al pie: `"Ver todos los clientes →"` (placeholder, ruta `/dashboard/clientes`)
- [ ] Estado vacío si no hay clientes: `"Todavía no tenés clientes registrados."` + link `"Agregar el primero"` (placeholder)

### Sección 6 — Banner de bienvenida (solo primera vez)

- [ ] Si `user` acaba de registrarse (lógica: verificar si `createdAt` tiene menos de 24 horas), mostrar un banner/card de bienvenida con:
  - Título: `"¡Tu estudio está listo! 🍸"`
  - Descripción: `"Empezá sumando a tus artistas y tus primeros clientes. Todo lo demás viene solo."`
  - CTA: `"Invitar a mi primer artista"` → placeholder

  > **Nota UX Writing:** "cargando tus primeros clientes" suena a una operación de sistema (upload/loading). "Sumando" es más natural y humano. "Invitar primer artista" le faltaba el artículo en español.
  - Botón de cierre (`×`) que oculta el banner (estado local con `useState`, no persistido)
- [ ] El banner se muestra **sobre** las KPI cards, arriba de todo
- [ ] Color: fondo con gradiente sutil de acento (naranja) a oscuro

---

## Estructura de archivos

```
site/src/
├── features/
│   └── dashboard/
│       ├── components/
│       │   ├── kpi-card.tsx                ← card de métrica individual
│       │   ├── kpi-cards-grid.tsx          ← grid de 4 KPIs
│       │   ├── today-appointments.tsx      ← lista de turnos del día
│       │   ├── appointment-status-badge.tsx ← badge reutilizable de estado de turno
│       │   ├── quick-actions.tsx           ← grid de acciones rápidas
│       │   ├── recent-clients.tsx          ← lista de últimos clientes
│       │   └── welcome-banner.tsx          ← banner de bienvenida (primera vez)
│       ├── data/
│       │   └── mock-data.ts               ← datos mock para todos los componentes
│       ├── utils/
│       │   └── greeting.ts               ← lógica del saludo por hora
│       └── index.ts                       ← re-exports
└── pages/
    └── dashboard.tsx                      ← reemplaza el placeholder actual
```

---

## Datos mock

Centralizar todos los datos falsos en `features/dashboard/data/mock-data.ts`:

```ts
// Estos datos se reemplazarán por React Query hooks en Fase 2
// cuando los endpoints de reportes y agenda estén disponibles.
// TODO: conectar a GET /api/v1/studios/:studioId/dashboard en Fase 2

export const MOCK_KPIS = { ... }
export const MOCK_APPOINTMENTS_TODAY: MockAppointment[] = [ ... ]
export const MOCK_RECENT_CLIENTS: MockClient[] = [ ... ]
```

> ⚠️ Todos los archivos de mock deben tener el comentario `// TODO: reemplazar con React Query hook en Fase 2` para facilitar la búsqueda cuando llegue el momento.

---

## Componente `KpiCard`

```tsx
interface KpiCardProps {
  icon: string
  label: string
  value: string
  trend?: {
    text: string
    direction: 'up' | 'down' | 'neutral'
  }
}
```

---

## Componente `AppointmentStatusBadge`

Badge reutilizable que se usará también en el módulo de Agenda (Fase 2):

```tsx
type AppointmentStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus
}

// Mapeo de status → label + color
const STATUS_CONFIG: Record<AppointmentStatus, { label: string; className: string }> = {
  pending:     { label: 'Pendiente',  className: 'bg-zinc-700 text-zinc-300' },
  confirmed:   { label: 'Confirmado', className: 'bg-blue-900 text-blue-300' },
  in_progress: { label: 'En curso',   className: 'bg-orange-900 text-orange-300' },
  completed:   { label: 'Completado', className: 'bg-emerald-900 text-emerald-300' },
  cancelled:   { label: 'Cancelado',  className: 'bg-red-900 text-red-300' },
}
```

> ℹ️ Este componente vive en `features/dashboard/components/` ahora y se **mueve o re-exporta** a `components/ui/` cuando se implemente el módulo de Agenda en Fase 2.

---

## Utilidad `greeting.ts`

```ts
// features/dashboard/utils/greeting.ts
export function getGreeting(fullName: string): string {
  const firstName = fullName.split(' ')[0]
  const hour = new Date().getHours()

  if (hour >= 6 && hour < 12) return `Buenos días, ${firstName} 👋`
  if (hour >= 12 && hour < 19) return `Buenas tardes, ${firstName} 👋`
  return `Buenas noches, ${firstName} 👋`
}
```

---

## Layout visual del dashboard

```
┌─────────────────────────────────────────────────────────┐
│  Buenos días, María 👋                                   │
│  Hoy es lunes 9 de marzo · Estudio: Ink & Soul          │
├─────────────────────────────────────────────────────────┤
│  [Banner bienvenida — solo si es nuevo usuario]          │
├──────────┬──────────┬──────────┬──────────┤
│ 💰 $45k  │ 🗓️ 6 turn│ 👤 4 cli  │ 🎨 3 art │  ← KPI cards
├──────────┴──────────┴──────────┴──────────┤
│                                                          │
│  Turnos de hoy                [Ver todos →]              │
│  ┌────────────────────────────────────────┐             │
│  │ 10:00  Lucas F.  · Rodrigo C.  · [Conf]│             │
│  │ 11:30  Ana R.    · Valentina T.· [En curso]│         │
│  │ 14:00  Matías G. · Rodrigo C.  · [Pend]│             │
│  └────────────────────────────────────────┘             │
│                                                          │
│  Acciones rápidas                                        │
│  [+ Nuevo turno] [+ Nuevo cliente] [+ Artista] [Reportes]│
│                                                          │
│  Clientes recientes             [Ver todos →]            │
│  ┌─────────────────────────────────────────┐            │
│  │ [LF] Lucas F.   · hace 2 días · [Nuevo] │            │
│  │ [AR] Ana R.     · hace 4 días · [VIP]   │            │
│  └─────────────────────────────────────────┘            │
└─────────────────────────────────────────────────────────┘
```

---

## Diseño y UX

- Fondo del área de contenido: `bg-zinc-950`
- Cards con fondo `bg-zinc-900`, border `border-zinc-800`, radio `rounded-xl`
- Valor principal de las KPI cards: `text-2xl font-bold text-white`
- El separador entre secciones usa espacio vertical (`space-y-8`) — sin líneas horizontales
- En mobile: las secciones se apilan verticalmente, la lista de turnos pasa a cards
- El banner de bienvenida tiene `position: relative` (no es un modal ni overlay)

---

## Dependencias

- US-103 (AppLayout) — el dashboard vive dentro del `<Outlet />` del layout autenticado
- `UserAvatar` de US-103 — reutilizado en "Clientes recientes"
- `useAuthStore` — para `user.fullName` (saludo) y nombre del estudio
- **Fase 2:** los mock data serán reemplazados por hooks de React Query:
  - `useStudioDashboard(studioId)` → `GET /api/v1/studios/:id/dashboard`
  - `useTodayAppointments(studioId)` → `GET /api/v1/appointments?date=today`
  - `useRecentClients(studioId)` → `GET /api/v1/clients?limit=3&sort=lastSession`

---

## Definition of Done

- [ ] `DashboardPage` reemplaza el placeholder actual con la vista completa
- [ ] Sección de saludo personalizado por hora del día funcionando
- [ ] 4 KPI cards renderizadas con mock data y tendencias
- [ ] Lista de turnos del día con 5 items mock y badges de estado
- [ ] Estado vacío de turnos implementado
- [ ] Grid de acciones rápidas con estado "Próximamente" donde aplica
- [ ] Lista de últimos clientes con mock data y clasificaciones
- [ ] Banner de bienvenida visible y cerrable con `×`
- [ ] `AppointmentStatusBadge` con los 5 estados
- [ ] Todos los archivos mock tienen comentario `// TODO: React Query en Fase 2`
- [ ] Responsive validado: 2 cols en mobile, 4 cols en desktop para KPIs
- [ ] Lista de turnos en cards (mobile) y tabla (desktop)
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
