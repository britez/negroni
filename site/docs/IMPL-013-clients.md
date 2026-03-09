# IMPL-013 — US-107 Alta de Cliente (Frontend)

> **US de referencia:** US-107 — Alta de Cliente en el Estudio  
> **Fecha:** 2026-03-08  
> **Autor:** dev sr frontend  
> **Estado:** ✅ Completado

---

## Resumen

Implementación completa del frontend para la feature de alta y listado de clientes.  
Incluye tipos, esquema Zod, hooks React Query, componentes UI y página con modal y búsqueda en tiempo real.

---

## Archivos creados / modificados

| Archivo | Tipo | Descripción |
|---|---|---|
| `src/types/client.ts` | ✨ nuevo | Interfaces `Client` y `CreateClientDto` |
| `src/features/clients/schemas.ts` | ✨ nuevo | `createClientSchema` (Zod v4) |
| `src/features/clients/hooks/use-clients.ts` | ✨ nuevo | Query: GET clientes + filtro client-side |
| `src/features/clients/hooks/use-clients.test.tsx` | ✨ nuevo | 10 tests |
| `src/features/clients/hooks/use-create-client.ts` | ✨ nuevo | Mutation: POST cliente + manejo 409 |
| `src/features/clients/hooks/use-create-client.test.tsx` | ✨ nuevo | 7 tests |
| `src/features/clients/components/linked-account-badge.tsx` | ✨ nuevo | Badge "Cuenta Negroni vinculada" con tooltip |
| `src/features/clients/components/linked-account-badge.test.tsx` | ✨ nuevo | 5 tests |
| `src/features/clients/components/clients-empty-state.tsx` | ✨ nuevo | Estado vacío con CTA |
| `src/features/clients/components/clients-empty-state.test.tsx` | ✨ nuevo | 6 tests |
| `src/features/clients/components/client-card.tsx` | ✨ nuevo | Card de cliente con avatar, tags, badge |
| `src/features/clients/components/client-card.test.tsx` | ✨ nuevo | 11 tests |
| `src/features/clients/components/client-form.tsx` | ✨ nuevo | Formulario RHF + Zod, 4 campos con hints |
| `src/features/clients/components/client-form.test.tsx` | ✨ nuevo | 17 tests |
| `src/features/clients/index.ts` | ✨ nuevo | Public API de la feature |
| `src/pages/clients-page.tsx` | ✨ nuevo | Página con modal, búsqueda, toast de éxito |
| `src/pages/clients-page.test.tsx` | ✨ nuevo | 13 tests |
| `src/App.tsx` | 🔧 mod | Agrega ruta `{ path: '/clientes', element: <ClientsPage /> }` |
| `src/utils/nav-items.ts` | 🔧 mod | Habilita Clientes: `available: true`, href `/clientes` |

---

## Tipos (`src/types/client.ts`)

```ts
export interface Client {
  id: string
  studioId: string
  fullName: string
  email: string | undefined
  phone: string | undefined
  medicalNotes: string | undefined
  tags: string[]
  linkedUserId: string | undefined
  createdByUserId: string
  createdAt: string
}

export interface CreateClientDto {
  fullName: string
  email?: string
  phone?: string
  medicalNotes?: string
  tags?: string[]
}
```

---

## Schema Zod (`src/features/clients/schemas.ts`)

```ts
export const createClientSchema = z.object({
  fullName: z.string().min(2, 'Ingresá al menos 2 caracteres'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  medicalNotes: z.string().optional(),
  tags: z.array(z.string()).optional(),
})
```

> Zod v4: `z.string().email()` — no usar `z.email()`.  
> El campo `email` permite string vacío (`z.literal('')`) para que el `<input>` no dispare error al no escribir nada.

---

## Hooks

### `useClients(studioId)`

- `useQuery({ queryKey: ['clients', studioId], ... })` — `enabled` cuando `studioId` es truthy.
- Expone `searchTerm`, `setSearchTerm`, `filteredClients` — filtro client-side por `fullName` o `email`.
- Filtro es case-insensitive; clientes sin email no crashean al filtrar.

### `useCreateClient({ studioId, onSuccess? })`

- `useMutation` → `POST /studios/:studioId/clients`.
- Maneja 409 `CLIENT_EMAIL_CONFLICT` → error `{ type: 'email_conflict', message: '...' }`.
- `onSuccess`: invalida query `['clients', studioId]` + llama callback opcional.
- Respuesta `r.data.data` (TransformInterceptor).

---

## Componentes

### `LinkedAccountBadge`
- Solo se renderiza si `linkedUserId !== undefined`.
- Badge ámbar con ícono checkmark.
- Tooltip (CSS `group-hover`) con el texto exacto de UX Writing.

### `ClientsEmptyState`
- Ícono 👤, texto vacío, CTA opcional.
- CTA solo aparece cuando `onRegister` está provisto.

### `ClientCard`
- Reutiliza `<UserAvatar>` de `components/shared/`.
- Muestra: avatar + nombre, email, teléfono, chips de tags, badge vinculado, fecha de alta.
- `<article>` con `aria-label="Cliente: {fullName}"`.
- `<time>` con `dateTime` ISO.

### `ClientForm`
- `react-hook-form` + `zodResolver`.
- 4 campos: `fullName` (requerido), `email`, `phone`, `medicalNotes`.
- Hints de UX Writing bajo email y medicalNotes.
- Botones: "Cancelar" + "Registrar cliente" (→ "Registrando…" cuando `isPending`).
- Prop `apiError: CreateClientApiError | null` para mostrar error 409 bajo el campo email.

---

## Página (`src/pages/clients-page.tsx`)

- Header: `<h1>Clientes</h1>` + botón "Registrar cliente".
- Input de búsqueda (`aria-label="Buscar clientes"`) conectado a `setSearchTerm`.
- Grid 1/2/3 col con `<ClientCard>` o `<ClientsEmptyState>`.
- `<RegisterClientModal>` — sub-componente local: maneja `useCreateClient`, limpia strings vacíos antes de mutar.
- `<SuccessToast>` — se auto-descarta a los 3s (`useEffect`). `role="status"` + `aria-live="polite"`.
- Spinner mientras `isLoading`.

---

## Routing y navegación

```tsx
// App.tsx — dentro de AppLayout children:
{ path: '/clientes', element: <ClientsPage /> }
```

```ts
// nav-items.ts — Clientes:
{ label: 'Clientes', icon: '👤', href: '/clientes', available: true, group: 'operaciones' }
```

---

## Cobertura de tests

| Archivo | Tests |
|---|---|
| `use-clients.test.tsx` | 10 |
| `use-create-client.test.tsx` | 7 |
| `linked-account-badge.test.tsx` | 5 |
| `clients-empty-state.test.tsx` | 6 |
| `client-card.test.tsx` | 11 |
| `client-form.test.tsx` | 17 |
| `clients-page.test.tsx` | 13 |
| **Total nuevos** | **69** |

**Total global tras US-107: 840 tests passing.**

---

## UX Writing aplicado

| Elemento | Texto |
|---|---|
| Título modal | "Registrar cliente" |
| Label fullName | "Nombre del cliente" |
| Label email | "Email (opcional)" |
| Hint email | "Si tiene cuenta en Negroni, su historial quedará vinculado automáticamente." |
| Label phone | "Teléfono (opcional)" |
| Label medicalNotes | "Notas de salud relevantes" |
| Hint medicalNotes | "Alergias, condiciones de piel, medicación. Solo el equipo del estudio puede verlas." |
| CTA submit | "Registrar cliente" |
| CTA cancel | "Cancelar" |
| Error 409 | "Ya hay un cliente con ese email en tu estudio." |
| Toast éxito | "Cliente registrado." |
| Badge | "Cuenta Negroni vinculada" |
| Tooltip badge | "Este cliente tiene una cuenta activa en Negroni. Podrá ver el estado de sus trabajos cuando lancemos el portal de clientes." |
| Empty state texto | "Todavía no registraste ningún cliente" |
| Empty state CTA | "Registrar el primer cliente" |
