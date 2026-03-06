# Site Frontend — Detailed Reference

## Component template

```tsx
// src/components/ui/example-card.tsx
interface ExampleCardProps {
  title: string
  description?: string
  children: React.ReactNode
}

export function ExampleCard({ title, description, children }: ExampleCardProps) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      )}
      <div className="mt-4">{children}</div>
    </div>
  )
}
```

Rules:
- File name: `kebab-case.tsx`
- Export: named (`export function`), never default
- Props interface: `{ComponentName}Props`, defined above the function
- Never use `React.FC`
- Tailwind classes only — no inline `style={{}}` for static values

---

## Feature module scaffold

```
src/features/clients/
├── components/
│   ├── client-card.tsx
│   └── client-form.tsx
├── hooks/
│   ├── use-clients.ts        ← list / read
│   └── use-create-client.ts  ← mutations
├── types.ts                  ← Client, CreateClientDto interfaces
└── index.ts                  ← re-exports public API
```

`index.ts` example:
```ts
export { ClientCard } from './components/client-card'
export { useClients } from './hooks/use-clients'
export type { Client } from './types'
```

---

## React Query templates

> **Rule:** Never call `useQuery` or `useMutation` directly from a component.
> Encapsulate them in a domain hook co-located with the feature.
> Components only consume hooks — they never own server-interaction logic.

### Query (read)
```ts
// src/features/clients/hooks/use-clients.ts
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import type { Client } from '../types'

export function useClients(studioId: string) {
  return useQuery<Client[]>({
    queryKey: ['clients', studioId],
    queryFn: () => api.get(`/studios/${studioId}/clients`).then(r => r.data),
    enabled: !!studioId,
  })
}
```

### Mutation (write)
```ts
// src/features/clients/hooks/use-create-client.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import type { Client, CreateClientDto } from '../types'

export function useCreateClient(studioId: string) {
  const queryClient = useQueryClient()

  return useMutation<Client, Error, CreateClientDto>({
    mutationFn: (dto) => api.post(`/studios/${studioId}/clients`, dto).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients', studioId] })
    },
  })
}
```

Query key conventions:
- `['clients', studioId]` — list of clients for a studio
- `['clients', studioId, clientId]` — single client detail
- `['appointments', studioId]` — list of appointments
- `['artists', studioId]` — list of artists

---

## Zustand store template

```ts
// src/store/use-studio-store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface StudioState {
  studioId: string | null
  studioName: string | null
  setStudio: (id: string, name: string) => void
  clearStudio: () => void
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set) => ({
      studioId: null,
      studioName: null,
      setStudio: (id, name) => set({ studioId: id, studioName: name }),
      clearStudio: () => set({ studioId: null, studioName: null }),
    }),
    { name: 'negroni-studio' }
  )
)
```

---

## Form template (React Hook Form + Zod)

```tsx
// src/features/clients/components/client-form.tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const clientSchema = z.object({
  fullName: z.string().min(2, 'Nombre requerido'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
})

type ClientFormValues = z.infer<typeof clientSchema>

interface ClientFormProps {
  onSubmit: (values: ClientFormValues) => void
  isLoading?: boolean
}

export function ClientForm({ onSubmit, isLoading }: ClientFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-zinc-700">Nombre</label>
        <input
          {...register('fullName')}
          className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        {errors.fullName && (
          <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {isLoading ? 'Guardando…' : 'Guardar cliente'}
      </button>
    </form>
  )
}
```

---

## Axios instance setup

```ts
// src/lib/axios.ts
import axios from 'axios'
import { useAuthStore } from '@/store/use-auth-store'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().clearAuth()
    }
    return Promise.reject(err)
  }
)
```

---

## Page / Route template

```tsx
// src/pages/clients.tsx
import { useStudioStore } from '@/store/use-studio-store'
import { useClients } from '@/features/clients'

export function ClientsPage() {
  const studioId = useStudioStore((s) => s.studioId)!
  const { data: clients, isLoading } = useClients(studioId)

  if (isLoading) return <div className="p-8 text-zinc-400">Cargando clientes…</div>

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-zinc-900">Clientes</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clients?.map((client) => (
          <div key={client.id} className="rounded-lg border border-zinc-200 p-4">
            {client.fullName}
          </div>
        ))}
      </div>
    </main>
  )
}
```

---

## Domain types reference

```ts
// src/types/index.ts

export interface Studio {
  id: string
  name: string
  slug: string
  founderId: string
  plan: 'free' | 'pro' | 'studio' | 'enterprise'
}

export interface User {
  id: string
  email: string
  fullName: string
  role: 'founder' | 'artist'
}

export interface StudioMembership {
  id: string
  studioId: string
  userId: string
  status: 'pending' | 'active' | 'inactive'
  commissionPct: number
}

export interface ArtistProfile {
  id: string
  userId: string
  bio?: string
  styles: string[]
  avatarUrl?: string
  isActive: boolean
}

export interface Client {
  id: string
  studioId: string
  fullName: string
  email?: string
  phone?: string
  medicalNotes?: string
  classification: 'new' | 'returning' | 'vip'
  createdAt: string
}

export interface Appointment {
  id: string
  studioId: string
  artistId: string
  clientId: string
  scheduledAt: string
  durationMin: number
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  depositAmount?: number
  totalAmount?: number
  notes?: string
}
```

---

## Environment variables

```bash
# .env.local (inside site/)
VITE_API_URL=http://localhost:3000
```

All env vars must start with `VITE_` to be accessible via `import.meta.env`.
Never use `process.env` in the frontend.
