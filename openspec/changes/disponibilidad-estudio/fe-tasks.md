# Tasks — US-110: Disponibilidad del Estudio (Frontend)

> Orden de ejecución: adentro → afuera.
> Cada tarea es completable en una sesión única.

---

## Fase 1 — Tipos

- [x] **1.1** Crear `site/src/types/studio.ts` con:
  - `DayOfWeek` (union type de 7 strings)
  - `DaySchedule` (enabled, openTime, closeTime)
  - `StudioAvailability` (id, studioId, defaultBlockMin, schedule, updatedAt)
  - `UpsertAvailabilityRequest` (para el PUT)
  - `TimeBlock` (startTime, endTime, available)
  - `AvailabilityBlocksResponse` (date, dayOfWeek, defaultBlockMin, blocks)

---

## Fase 2 — Schema

- [x] **2.1** Crear `site/src/features/studio/schemas.ts` con:
  - `DAYS_OF_WEEK` (array de 7 días)
  - `BLOCK_DURATIONS` (15, 30, 60, 90, 120)
  - `DAY_LABELS` (Lunes-Domingo)
  - `BLOCK_DURATION_LABELS` (15 min - 2 horas)
  - `availabilitySchema` (zod schema con validación)
  - `AvailabilityFormValues` (tipo inferido)

---

## Fase 3 — Hooks

- [x] **3.1** Crear `site/src/features/studio/hooks/use-studio-availability.ts`:
  - Query: GET /api/v1/studios/:studioId/availability
  - queryKey: ['studio-availability', studioId]
  - enabled: Boolean(studioId)
  - staleTime: 0

- [x] **3.2** Crear `site/src/features/studio/hooks/use-upsert-availability.ts`:
  - Mutation: PUT /api/v1/studios/:studioId/availability
  - onSuccess: invalidate query + toast
  - onError: toast de error

---

## Fase 4 — Componentes

- [x] **4.1** Crear `site/src/features/studio/components/availability-day-row.tsx`:
  - Props: day, label, value, onChange, disabled
  - Toggle enable/disable + time inputs
  - Estados: disabled (opacity-50), enabled, row-locked

- [x] **4.2** Crear `site/src/features/studio/components/availability-form-skeleton.tsx`:
  - Skeleton con 7 filas + select + botón

- [x] **4.3** Crear `site/src/features/studio/components/availability-form.tsx`:
  - React Hook Form con zodResolver
  - 7 AvailabilityDayRow
  - Select defaultBlockMin
  - Mensaje informativo (CA-8)
  - Botón submit con estado loading

---

## Fase 5 — Página

- [x] **5.1** Crear `site/src/pages/configuracion-page.tsx`:
  - Obtiene studioId de useAuth
  - Orchestra useStudioAvailability + useUpsertAvailability
  - Estados: loading (skeleton), error (inline), ready (form)
  - Toast feedback post-submit

---

## Fase 6 — Router y navegación

- [x] **6.1** Modificar `site/src/App.tsx`:
  - Agregar ruta /configuracion dentro de AppLayout

- [x] **6.2** Modificar `site/src/utils/nav-items.ts`:
  - Agregar ítem Configuración (⚙️)

---

## Fase 7 — Barrel exports

- [x] **7.1** Crear `site/src/features/studio/index.ts`:
  - Exports de todos los hooks, componentes y tipos

---

## Fase 8 — Tests

- [x] **8.1** Crear tests para `use-studio-availability.ts`
- [x] **8.2** Crear tests para `use-upsert-availability.ts`
- [x] **8.3** Crear tests para `availability-day-row.tsx`
- [x] **8.4** Crear tests para `availability-form.tsx`
- [x] **8.5** Crear tests para `configuracion-page.tsx`

---

## Resumen

| Fase | Tareas |
|------|--------|
| 1 | 1 (tipos) ✅ |
| 2 | 1 (schema) ✅ |
| 3 | 2 (hooks) ✅ |
| 4 | 3 (componentes) ✅ |
| 5 | 1 (página) ✅ |
| 6 | 2 (router + nav) ✅ |
| 7 | 1 (barrel) ✅ |
| 8 | 5 (tests) ✅ |
| **Total** | **16** (16 ✅) |
