# FE Design — US-110: Disponibilidad del Estudio

**Spec origen:** openspec/changes/disponibilidad-estudio/specs/frontend/spec.md
**Stack:** react-ts · react-query v5 · react-hook-form v7 · zod v4 · vitest
**Fecha:** 2026-03-21

---

## Árbol de componentes

```
ConfiguracionPage                    ← SMART: obtiene studioId, orquesta hooks, gestiona loading/error
│
│   [isLoading]  ──▶  <AvailabilityFormSkeleton />   ← DUMB: placeholder durante carga
│   [isError]    ──▶  error inline (texto directo, sin componente separado — ver D-5)
│   [ready]      ──▶  <AvailabilityForm />
│
└── AvailabilityForm                 ← DUMB: contiene RHF, recibe initialValues + onSubmit + isSubmitting
    │
    ├── AvailabilityDayRow (×7)      ← DUMB: fila por día — toggle + time inputs
    │
    ├── <select> defaultBlockMin     ← nativo HTML — no componente separado (ver D-4)
    │
    ├── <p> mensaje informativo      ← texto estático CA-8, inline en AvailabilityForm
    │
    └── <button> "Guardar disponibilidad"
```

**Componentes smart:** 1 (ConfiguracionPage)
**Componentes dumb:** 3 (AvailabilityForm, AvailabilityDayRow, AvailabilityFormSkeleton)
**Hooks:** 2 (useStudioAvailability, useUpsertAvailability)

---

## Archivos

| Acción | Archivo | Qué contiene |
|---|---|---|
| CREAR | `site/src/types/studio.ts` | DayOfWeek, DaySchedule, StudioAvailability, UpsertAvailabilityRequest, TimeBlock, AvailabilityBlocksResponse |
| CREAR | `site/src/features/studio/schemas.ts` | availabilitySchema, AvailabilityFormValues, DAYS_OF_WEEK, BLOCK_DURATIONS, DAY_LABELS, BLOCK_DURATION_LABELS |
| CREAR | `site/src/features/studio/hooks/use-studio-availability.ts` | useStudioAvailability — GET query |
| CREAR | `site/src/features/studio/hooks/use-upsert-availability.ts` | useUpsertAvailability — PUT mutation |
| CREAR | `site/src/features/studio/components/availability-day-row.tsx` | fila por día: toggle + time inputs |
| CREAR | `site/src/features/studio/components/availability-form-skeleton.tsx` | skeleton de carga |
| CREAR | `site/src/features/studio/components/availability-form.tsx` | formulario completo (RHF) |
| CREAR | `site/src/features/studio/index.ts` | barrel export de la feature |
| CREAR | `site/src/pages/configuracion-page.tsx` | página /configuracion — smart container |
| MODIFICAR | `site/src/App.tsx` | agregar ruta `{ path: '/configuracion', element: <ConfiguracionPage /> }` dentro de AppLayout children |
| MODIFICAR | `site/src/utils/nav-items.ts` | agregar ítem Configuración (group: 'gestion', available: true) |
| CREAR | `site/src/features/studio/hooks/use-studio-availability.test.ts` | tests unitarios del hook query |
| CREAR | `site/src/features/studio/hooks/use-upsert-availability.test.ts` | tests unitarios del hook mutation |
| CREAR | `site/src/features/studio/components/availability-day-row.test.tsx` | tests del componente fila |
| CREAR | `site/src/features/studio/components/availability-form.test.tsx` | tests del formulario (validación, submit, estados) |
| CREAR | `site/src/pages/configuracion-page.test.tsx` | tests de integración de la página |

**Total: 11 archivos nuevos · 2 modificaciones**

---

## Flujo de datos

```
GET /api/v1/studios/:studioId/availability
    │
    ▼
useStudioAvailability(studioId)
    │  queryKey: ['studio-availability', studioId]
    │  enabled: Boolean(studioId)
    │  staleTime: 0
    │  retorna: StudioAvailability | undefined
    │  nota: { data: null } con 200 OK → data undefined (React Query normaliza)
    │
    ▼
ConfiguracionPage
    │  const { user } = useAuth()
    │  const studioId = user?.studioId ?? ''
    │  const { data, isLoading, isError } = useStudioAvailability(studioId)
    │  const { mutate, isPending } = useUpsertAvailability(studioId)
    │
    ├── [isLoading]   ──▶ <AvailabilityFormSkeleton />
    ├── [isError]     ──▶ <p>No se pudo cargar la configuración</p>
    └── [ready]       ──▶ <AvailabilityForm
                              initialValues={data ?? null}
                              isSubmitting={isPending}
                              onSubmit={(values) => mutate(values)}
                          />

AvailabilityForm (componente dumb)
    │  useForm<AvailabilityFormValues>({
    │    resolver: zodResolver(availabilitySchema),
    │    defaultValues: initialValues ?? DEFAULT_AVAILABILITY_VALUES
    │  })
    │
    ├── Controller (×7) ──▶ <AvailabilityDayRow
    │                           day={day}
    │                           label={DAY_LABELS[day]}
    │                           value={field.value}
    │                           onChange={field.onChange}
    │                           disabled={isSubmitting}
    │                       />
    │
    ├── <select> defaultBlockMin  (register('defaultBlockMin'))
    │   opciones: BLOCK_DURATIONS × BLOCK_DURATION_LABELS
    │
    ├── <p> "Los cambios se aplican a los nuevos turnos..."  (CA-8)
    │
    └── <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando…' : 'Guardar disponibilidad'}
        </button>

onSubmit válido:
    AvailabilityForm.handleSubmit(values)
        │  transforma AvailabilityFormValues → UpsertAvailabilityRequest
        │  (son estructuralmente idénticos — sin transformación extra)
        └──▶ props.onSubmit(values)
                 └──▶ ConfiguracionPage.mutate(values)

PUT /api/v1/studios/:studioId/availability
    │
    onSuccess:
        invalidateQueries(['studio-availability', studioId])
        feedback al usuario (ver D-6 — sin librería de toast instalada)
    onError:
        feedback genérico al usuario
```

---

## Decisiones de composición

**D-1 — `AvailabilityDayRow` usa `Controller` de RHF, no `register`**

Decisión: los inputs de cada día se integran con RHF via `<Controller>` y `field.onChange`, no via `register`.

Contexto: el campo `schedule.monday` es un objeto `{ enabled, openTime, closeTime }` — no un valor primitivo. `register` está diseñado para inputs primitivos con `name` string. `Controller` permite pasar el objeto completo al componente hijo.

Alternativa considerada: usar tres `register` separados por campo (`schedule.monday.enabled`, `schedule.monday.openTime`, etc.) y desestructurar en `AvailabilityDayRow`.

Elegida porque: `Controller` preserva la separación de responsabilidades — `AvailabilityDayRow` recibe `value: DaySchedule` y `onChange: (v: DaySchedule) => void`, sin acoplarse a los nombres de campo del form. Es testeable de forma aislada sin contexto de RHF.

---

**D-2 — `useUpsertAvailability` recibe `studioId` en el factory del hook, no en el dto**

Decisión: la firma es `useUpsertAvailability(studioId: string)`, donde `studioId` es parte del closure del hook.

Contexto: el patrón establecido en `use-create-client.ts` es `useCreateClient({ studioId, onSuccess })`. `studioId` forma parte de la URL, no del body del request.

Alternativa considerada: recibir `studioId` como parte del dto de mutación.

Elegida porque: sigue el patrón existente del proyecto y mantiene el contrato limpio — el caller no necesita recordar pasar el studioId cada vez que llama a `mutate`.

---

**D-3 — `ConfiguracionPage` es una página full-screen, no una sección del dashboard**

Decisión: crear `/configuracion` como página propia dentro del AppLayout, con header sticky + scroll interior. Misma estructura que `ClientsPage`.

Contexto: la US dice "sección en /configuracion en Fase 1". El proyecto nunca usa modales para formularios (feedback existente en memoria del proyecto). `CreateClientPage` y `CreateTattooWorkPage` siguen el mismo patrón.

Alternativa considerada: integrar como sección dentro de `DashboardPage` sin ruta propia.

Elegida porque: ruta propia es más simple de navegar, testear y extender. El nav-item de Configuración en la sidebar confirma que es una sección de primer nivel.

---

**D-4 — `select` de `defaultBlockMin` es un `<select>` nativo, no un componente separado**

Decisión: usar `<select>` HTML nativo dentro de `AvailabilityForm`, sin extraer un componente.

Contexto: el proyecto no tiene un componente `<Select>` reutilizable en `components/ui/`. Los únicos componentes UI existentes son `button.tsx`, `accordion.tsx`, `spinner.tsx`.

Alternativa considerada: crear un componente `BlockDurationSelect` separado.

Elegida porque: no hay suficiente complejidad ni reutilización que justifique un componente extra. Si en Fase 2 se necesita el select en otro lugar, se extrae entonces.

---

**D-5 — Error de carga inicial es inline, sin componente separado**

Decisión: el estado de error del GET inicial se renderiza como un `<p>` inline en `ConfiguracionPage`, no como un componente `ErrorState` separado.

Contexto: el proyecto no tiene un componente `ErrorState` reutilizable. `ClientsPage` hace `if (isLoading) return <Spinner />` sin manejar error explícito en la UI.

Alternativa considerada: crear un componente `AvailabilityErrorState`.

Elegida porque: el caso de error de carga inicial es simple (un texto). No hay suficiente contenido ni CTA que justifique encapsular en un componente.

---

**D-6 — Toast de éxito: feedback con estado local, sin librería externa**

Decisión: el proyecto no tiene ninguna librería de toast instalada (`sonner`, `react-hot-toast`, ni similar). El feedback de éxito/error post-mutation se implementa con un estado local `{ type: 'success' | 'error', message: string } | null` en `ConfiguracionPage`, renderizado como un banner/mensaje temporal inline.

Contexto: la spec menciona toast "Disponibilidad guardada" pero no hay librería disponible en el proyecto.

Alternativa considerada: instalar `sonner` (usado por shadcn/ui) o `react-hot-toast`.

Elegida porque: no agregar dependencias no acordadas en el diseño. El feedback inline es suficiente para Fase 1 y sigue el mismo patrón de feedback que el resto del proyecto (errores inline, sin notificaciones flotantes). Si se decide agregar sonner, es un cambio de una línea.

**Nota para fe-apply:** si el equipo decide instalar sonner antes de implementar, cambiar el feedback por `toast.success('Disponibilidad guardada')`. El hook `useUpsertAvailability` acepta un `onSuccess` callback desde la página que activa el toast.

---

**D-7 — `AvailabilityFormSkeleton` es un componente separado, no inline en `ConfiguracionPage`**

Decisión: extraer el skeleton a un componente propio.

Contexto: el skeleton tiene 7 filas (una por día) + un select + un botón — suficiente estructura como para que inline quede ruidoso.

Alternativa considerada: renderizar el skeleton directo en `ConfiguracionPage`.

Elegida porque: testeable de forma aislada. La página queda limpia. Sigue el principio de componentes pequeños y con responsabilidad única.

---

**D-8 — `defaultBlockMin` en RHF como número, no como string**

Decisión: el `<select>` nativo retorna strings. Se necesita transformar el valor a número antes de validar con Zod.

El schema usa `z.union([z.literal(15), ...])`. Con `react-hook-form`, la forma correcta de manejar un `<select>` que retorna string pero espera número es usar `valueAsNumber` en el `register`:

```tsx
<select {...register('defaultBlockMin', { valueAsNumber: true })}>
```

Esto convierte automáticamente el string a número antes de la validación. No requiere transformación manual en `onSubmit`.

Alternativa considerada: transformar manualmente en `handleSubmit`.

Elegida porque: usar `valueAsNumber` es el patrón idiomatic de RHF para este caso.

---

**D-9 — Estructura `features/studio/` nueva, sin barrel existente**

Decisión: crear `features/studio/` desde cero, siguiendo exactamente la estructura de `features/clients/`.

Contexto: la feature `studio` no existe aún en el proyecto.

```
site/src/features/studio/
├── components/
│   ├── availability-day-row.tsx
│   ├── availability-day-row.test.tsx
│   ├── availability-form.tsx
│   ├── availability-form.test.tsx
│   ├── availability-form-skeleton.tsx
│   └── (availability-form-skeleton.test.tsx — opcional, componente visual simple)
├── hooks/
│   ├── use-studio-availability.ts
│   ├── use-studio-availability.test.ts
│   ├── use-upsert-availability.ts
│   └── use-upsert-availability.test.ts
├── schemas.ts
└── index.ts
```

---

## Open questions

**OQ-1 — Toast library**
La spec menciona toast pero el proyecto no tiene librería instalada. ¿Se instala `sonner` antes de fe-apply, o se implementa el feedback inline como se propone en D-6?
Impacto: mínimo — solo afecta el mecanismo de feedback post-submit en `useUpsertAvailability`.

**OQ-2 — Nav item icon**
`nav-items.ts` usa emojis como íconos. ¿Qué emoji usa el ítem de Configuración? Propuesta: `'⚙️'`.
Impacto: cosmético.

**OQ-3 — `data: null` del backend**
La spec y las decisiones confirmadas indican que GET devuelve `{ data: null }` con 200 OK cuando no hay config (no 404). React Query retorna `null` para ese caso — `data` en el hook será `null`, no `undefined`. La page pasa `initialValues={data ?? null}` que cubre ambos casos (`null` y `undefined`). Sin impacto funcional, pero el tipo de retorno del hook debería ser `StudioAvailability | null | undefined` para ser preciso.
Impacto: tipado del hook — aclarar en fe-apply.

---

*fe-design v1.0 · negroni · US-110 · 2026-03-21*
