# IMPL-005 — Early Access Form

**Referencia:** [US-005 — Early Access Form](../../docs/features/phase-0/US-005-early-access-form.md)  
**Fecha:** 2026-03-05  
**Estado:** En implementación

---

## Resumen técnico

El formulario de early access es el **principal punto de conversión** de la Fase 0. Captura email + nombre del estudio y lo envía a un endpoint externo (Formspree / Resend) sin necesidad del backend NestJS.

---

## Arquitectura de componentes

```
EarlyAccessSection          (section wrapper, fondo acento, título + subtítulo)
└── EarlyAccessForm         (formulario con RHF + Zod + useMutation)
```

---

## Decisiones de diseño

### Manejo de formulario: React Hook Form + Zod

- `useForm` con `zodResolver` para validación declarativa
- Schema:
  ```ts
  z.object({
    email:      z.string().email('Email inválido'),
    studioName: z.string().min(2, 'Mínimo 2 caracteres').max(80, 'Máximo 80 caracteres'),
  })
  ```
- Validación en `onSubmit` (RHF default)

### Mutación HTTP: React Query `useMutation`

- `mutationFn`: `fetch` al endpoint `VITE_EARLY_ACCESS_FORM_URL`
- Body: `{ email, studioName, plan? }`
- Headers: `Content-Type: application/json`, `Accept: application/json`

### Captura del plan desde URL

El componente lee `window.location.search` en cada render para capturar `?plan=pro|studio`. Se incluye en el body del POST si está presente.

### Estados del formulario

| Estado     | Condición                  | UI                                              |
|------------|----------------------------|-------------------------------------------------|
| `idle`     | `!isPending && !isSuccess` | Formulario visible                              |
| `loading`  | `isPending`                | Botón deshabilitado + spinner SVG animado       |
| `success`  | `isSuccess`                | Formulario reemplazado por mensaje de éxito     |
| `error`    | `isError`                  | Mensaje de error + formulario preservado        |

### Fondo de sección diferenciado

`bg-gradient-to-b from-amber-500/10 to-zinc-950` — gradiente sutil desde amber hacia el fondo oscuro, visualmente diferenciado del resto de secciones.

---

## Infraestructura React Query

- `site/src/lib/query-client.ts` — instancia singleton `QueryClient`
- `site/src/main.tsx` — wrapping con `<QueryClientProvider>`
- `site/src/test/render-with-query.tsx` — helper de tests (fresh client por test)

---

## Variables de entorno

```
VITE_EARLY_ACCESS_FORM_URL=https://formspree.io/f/YOUR_FORM_ID
```

Documentada en `.env.example` en la raíz del repo.

---

## Archivos a crear/modificar

| Archivo | Acción |
|---|---|
| `.env.example` | Crear |
| `site/src/lib/query-client.ts` | Crear |
| `site/src/main.tsx` | Modificar (agregar QueryClientProvider) |
| `site/src/test/render-with-query.tsx` | Crear |
| `site/src/features/landing/early-access-form.tsx` | Crear |
| `site/src/features/landing/early-access-form.test.tsx` | Crear |
| `site/src/features/landing/early-access-section.tsx` | Crear |
| `site/src/features/landing/early-access-section.test.tsx` | Crear |
| `site/src/pages/landing.tsx` | Modificar (reemplazar placeholder) |
| `site/src/pages/landing.test.tsx` | Modificar (agregar tests US-005) |

---

## Commits atómicos planificados

1. `docs(site): add IMPL-005-early-access-form analysis`
2. `chore(site): configure QueryClient provider and env.example (US-005)`
3. `feat(site): add EarlyAccessForm with RHF, Zod, useMutation (US-005)`
4. `feat(site): add EarlyAccessSection (US-005)`
5. `feat(site): integrate EarlyAccessSection into LandingPage (US-005)`
