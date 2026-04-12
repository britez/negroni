# FE-INIT Context — US-110 Disponibilidad del Estudio

> Generated: 2026-03-21
> Change: disponibilidad-estudio
> Artifact store mode: openspec

---

## Backend Verification

**Estado:** APROBADO (confirmado por orquestador — contratos de API provistos explícitamente)

Nota: No se encontró entrada `be-verify` en state.yaml. El orquestador declaró el backend completo
y proveyó los tipos de dominio y contratos de API verificados. Se procede bajo esta garantía.

---

## Stack Detectado

| Variable        | Valor                    | Fuente         |
|-----------------|--------------------------|----------------|
| `stack`         | `react-ts`               | package.json + .tsx files |
| `state_server`  | `react-query`            | @tanstack/react-query v5 |
| `form_lib`      | `react-hook-form`        | react-hook-form v7 |
| `test_runner`   | `vitest`                 | vitest v4 devDep |
| `validation_lib`| `zod`                    | zod v4 dep |
| `stack_skill`   | no disponible            | ~/.claude/skills/stack/react-ts/SKILL.md no encontrado — usar prácticas genéricas |
| `router`        | `react-router-dom` v7    | package.json |
| `http_client`   | `axios`                  | src/lib/axios.ts |
| `global_store`  | `zustand`                | src/store/use-auth-store.ts |

---

## Contrato de API — US-110

Fuente: US-110-disponibilidad-estudio.md (sección "Contrato de API") + tipos provistos por orquestador.

### Endpoints

#### GET /api/v1/studios/:studioId/availability
```
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "defaultBlockMin": 90,
    "schedule": {
      "monday":    { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
      "tuesday":   { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
      "wednesday": { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
      "thursday":  { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
      "friday":    { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
      "saturday":  { "enabled": false, "openTime": "10:00", "closeTime": "14:00" },
      "sunday":    { "enabled": false, "openTime": "10:00", "closeTime": "14:00" }
    },
    "updatedAt": "2026-04-01T10:00:00.000Z"
  }
}
```

#### PUT /api/v1/studios/:studioId/availability
```
Authorization: Bearer <accessToken>

Body:
{
  "defaultBlockMin": 90,
  "schedule": {
    "monday":    { "enabled": true,  "openTime": "10:00", "closeTime": "20:00" },
    ...
  }
}

→ 200 OK  { "data": { StudioAvailability } }
```

#### GET /api/v1/studios/:studioId/availability/blocks?date=YYYY-MM-DD
```
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": {
    "date": "2026-04-15",
    "dayOfWeek": "wednesday",
    "defaultBlockMin": 90,
    "blocks": [
      { "startTime": "10:00", "endTime": "11:30", "available": true },
      { "startTime": "11:30", "endTime": "13:00", "available": false },
      ...
    ]
  }
}
```

### Domain Types

```typescript
export type DayOfWeek =
  | 'monday' | 'tuesday' | 'wednesday' | 'thursday'
  | 'friday' | 'saturday' | 'sunday'

export interface DaySchedule {
  enabled: boolean
  openTime: string   // "HH:mm"
  closeTime: string  // "HH:mm"
}

export interface StudioAvailability {
  id: string
  studioId: string
  defaultBlockMin: 15 | 30 | 60 | 90 | 120
  schedule: Record<DayOfWeek, DaySchedule>
  updatedAt: string
}

export interface TimeBlock {
  startTime: string   // "HH:mm"
  endTime: string     // "HH:mm"
  available: boolean
}

export interface AvailabilityBlocksResponse {
  date: string
  dayOfWeek: DayOfWeek
  defaultBlockMin: number
  blocks: TimeBlock[]
}
```

---

## Historia US-110 — Secciones Relevantes para Frontend

### Criterios de Aceptación (frontend scope)
1. El founder puede configurar qué días de la semana atiende el estudio.
2. El founder puede configurar franja horaria apertura/cierre para cada día habilitado.
3. El founder puede configurar la duración por defecto del bloque de turno (15, 30, 60, 90, 120 min).
4. *(Backend — ignorado)*
5. *(Backend — ignorado)*
6. *(Backend — ignorado)*
7. *(Backend — ignorado)*
8. La configuración puede actualizarse sin perder appointments ya agendados.
   → Frontend: mensaje informativo en el form: "Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican."

**Criterios de aceptación del frontend: 4 ítems (CA-1, CA-2, CA-3, CA-8)**

### Tareas Frontend (del US)
- [ ] Tipos en `site/src/types/studio.ts`
- [ ] Hook `use-studio-availability.ts` — GET
- [ ] Hook `use-upsert-availability.ts` — PUT mutation
- [ ] Componente `availability-day-row.tsx` — fila por día
- [ ] Componente `availability-form.tsx` — formulario completo
- [ ] Página/sección en `/configuracion` (Fase 1: sección dentro de configuración)
- [ ] Actualizar `utils/nav-items.ts` si se agrega ruta

**Total tareas frontend: 7**

### UX Writing (del US — Tareas Frontend)
- Label botón guardar: "Guardar disponibilidad"
- Mensaje informativo: "Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican."
- Toast success (inferido del hook): "Disponibilidad guardada"
- Select defaultBlockMin opciones: "15 min", "30 min", "1 hora", "1 hora 30 min", "2 horas"
- Toggle days: labels en español (Lunes, Martes, Miércoles, Jueves, Viernes, Sábado, Domingo)
- Placeholder hora apertura/cierre: "10:00" / "20:00"

**UX Writing items: 6**

### Secciones Ignoradas (corresponden al BE-AGENT)
- Tareas — Backend (entidad de dominio, ORM, migrations, use cases, controller, modules, testing BE)
- Nuevo Concepto de Dominio (StudioAvailability entity)
- Criterios de aceptación CA-4, CA-5, CA-6, CA-7 (comportamiento del backend)
- DoD items: PUT persiste, GET blocks calcula, 403 founder, tests unitarios BE

---

## Patrones Existentes a Reusar

### Estructura de feature
```
site/src/features/{feature}/
├── components/          # componentes presentacionales
├── hooks/               # hooks de datos (useQuery/useMutation)
├── schemas.ts           # zod schemas
└── index.ts             # barrel export
```
Patrón confirmado en `features/clients/`, `features/auth/`, `features/dashboard/`.

### Hook de query (patron de use-clients.ts)
```typescript
useQuery({
  queryKey: ['resource', id],
  queryFn: async () => {
    const r = await api.get<{ data: T }>(`/studios/${id}/resource`)
    return r.data.data
  },
  enabled: Boolean(id),
})
```

### Hook de mutation (patrón de use-create-client.ts)
```typescript
useMutation<ReturnType, ApiError, InputDto>({
  mutationFn: async (dto) => {
    try {
      const r = await api.put/post<{ data: T }>(`/endpoint`, dto)
      return r.data.data
    } catch (err) {
      throw parseError(err)
    }
  },
  onSuccess: () => {
    void queryClient.invalidateQueries({ queryKey: [...] })
    onSuccess?.()
  },
})
```

### Form (patrón de client-form.tsx)
```typescript
useForm<FormValues>({
  resolver: zodResolver(schema),
  defaultValues: { ... },
})
```

### Axios client
- `import { api } from '@/lib/axios'`
- baseURL: `${import.meta.env.VITE_API_URL}/api/v1`
- Auth header inyectado automáticamente por interceptor

### StudioId sourcing
```typescript
const { user } = useAuth()
const studioId = user?.studioId ?? ''
```

### Test utilities
- `renderWithProviders(ui, { route })` — wraps con QueryClient + MemoryRouter
- `renderWithQuery(ui)` — solo QueryClient
- Vitest + @testing-library/react

### Routing
- AppLayout wraps todas las rutas autenticadas
- Patrón: `{ path: '/nueva-ruta', element: <NuevaPagina /> }` dentro del AppLayout children
- La US-110 define: sección dentro de `/configuracion` (ruta nueva a crear)
- No existe aún `configuracion-page.tsx`

### Estilos (Tailwind)
- Bg principal: `bg-zinc-950`
- Cards/inputs: `bg-zinc-800`, `bg-zinc-900`
- Borders: `border-zinc-700`
- Accent/primary: `amber-500`, `amber-400`
- Text primary: `text-white`, `text-zinc-200`
- Text secondary: `text-zinc-400`, `text-zinc-500`
- Error text: `text-red-400`
- Inputs: `rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50`
- Btn primary: `rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors`

---

## Decisiones No Obvias

1. **`defaultBlockMin` es un union type** (`15 | 30 | 60 | 90 | 120`) en el backend — el schema Zod debe usar `z.union` o `z.enum` con valores numéricos, no solo `z.number()`.

2. **`schedule` es un `Record<DayOfWeek, DaySchedule>`** — el form debe inicializar los 7 días incluso los deshabilitados, para que PUT envíe el objeto completo.

3. **No existe `configuracion-page.tsx` aún** — fe-design deberá decidir si crear la página nueva o integrar como sección en dashboard. La US dice "sección en /configuracion en Fase 1".

4. **studioId puede ser null** (`AuthUser.studioId: string | null`) — los hooks deben hacer `enabled: Boolean(studioId)` para no llamar a la API con studioId vacío.

5. **`openTime`/`closeTime` son strings "HH:mm"** — los inputs de tipo `time` de HTML retornan este formato, lo cual simplifica el binding. No hay conversión de timezone en v1.

6. **`use-studio-availability.ts` vs `use-upsert-availability.ts`** — la US define GET en un hook y PUT en otro, siguiendo el patrón de separación query/mutation ya establecido en el proyecto.

---

## Estructura Objetivo de la Feature

```
site/src/
├── types/
│   └── studio.ts                              ← NUEVO (o extender si existe)
├── features/studio/
│   ├── components/
│   │   ├── availability-day-row.tsx           ← NUEVO
│   │   └── availability-form.tsx              ← NUEVO
│   ├── hooks/
│   │   ├── use-studio-availability.ts         ← NUEVO
│   │   └── use-upsert-availability.ts         ← NUEVO
│   └── schemas.ts                             ← NUEVO
├── pages/
│   └── configuracion-page.tsx                 ← NUEVO (crea la ruta /configuracion)
└── utils/
    └── nav-items.ts                           ← MODIFICAR (agregar Configuración)
```

---

*fe-init v1.0 · negroni · US-110 · 2026-03-21*
