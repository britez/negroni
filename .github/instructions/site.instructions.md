---
applyTo: "site/**"
---

# Site — Frontend Instructions (Vite 7 + React 19 + TypeScript + TailwindCSS 4)

## Tech Stack

| Tool | Version | Notes |
|---|---|---|
| Vite | ^7.3 | Build tool and dev server |
| React | ^19.2 | UI library |
| TypeScript | ~5.9 | Strict mode enabled |
| TailwindCSS | ^4.2 | Via `@tailwindcss/vite` plugin — **no config file** |
| ESLint | ^9 | Flat config (`eslint.config.js`) |

## Project entry points

- `site/src/main.tsx` — React app bootstrap
- `site/src/App.tsx` — Root component and router entry
- `site/src/index.css` — Global CSS, imports TailwindCSS
- `site/vite.config.ts` — Vite config with React + Tailwind plugins

## TailwindCSS v4 — Critical differences from v3

- **No `tailwind.config.js` or `tailwind.config.ts`** — do not create one.
- **No `@tailwind` directives** — do not use `@tailwind base`, `@tailwind components`, `@tailwind utilities`.
- CSS entry must use: `@import "tailwindcss";`
- Custom theme tokens are defined inside CSS using `@theme { ... }` blocks.
- The plugin is registered in `vite.config.ts` as `tailwindcss()` from `@tailwindcss/vite`.

## Component structure

```
site/src/
├── components/
│   ├── ui/           ← primitive UI components (Button, Input, Card, Modal…)
│   └── shared/       ← domain-aware shared components (StudioHeader, ArtistCard…)
├── features/
│   ├── agenda/       ← appointment calendar and booking
│   ├── artists/      ← artist profiles and management
│   ├── clients/      ← CRM: client list, detail, history
│   ├── billing/      ← payments, deposits, invoices
│   ├── portfolio/    ← gallery, image upload
│   ├── inventory/    ← stock management
│   └── reports/      ← charts and analytics
├── pages/            ← route-level views, one file per route
├── hooks/            ← custom React hooks (prefix: `use`)
├── lib/              ← third-party lib setup (axios instance, react-query client)
├── store/            ← Zustand stores (one file per domain)
├── types/            ← shared TypeScript types and interfaces
└── utils/            ← pure utility functions
```

## Code patterns

### Components
- Always use **named exports** (not default) for components.
- Props interface must be named `{ComponentName}Props`.
- Use functional components with explicit return type only when needed for clarity.

```tsx
// ✅ Correct
interface ArtistCardProps {
  name: string
  styles: string[]
}

export function ArtistCard({ name, styles }: ArtistCardProps) {
  return <div>...</div>
}
```

### Hooks
- Prefix with `use`. Export as named.
- Keep in `src/hooks/` unless tightly coupled to a feature (then co-locate in `features/`).

### Styles
- Use Tailwind utility classes directly on JSX elements.
- Avoid inline `style={{}}` unless dealing with truly dynamic values (e.g. CSS custom properties).
- Do not use `App.css` or per-component CSS files — use Tailwind only.

### Imports
- Use `@/` alias for anything inside `src/`.
- Do not use relative imports deeper than 2 levels (`../../`).

## State management

- **Server state**: React Query (`@tanstack/react-query`) — all API calls go through query/mutation hooks.
- **Client/UI state**: Zustand stores in `src/store/`.
- **Form state**: React Hook Form (`react-hook-form`) with Zod schema validation.

### ⚠️ Domain hook rule — non-negotiable

Never call `useQuery` or `useMutation` directly from a component.
Always encapsulate them in a **domain-oriented custom hook** co-located with the feature:

```ts
// ✅ Correct — hook encapsulates server interaction
// src/features/clients/hooks/use-create-client.ts
export function useCreateClient() {
  return useMutation({
    mutationFn: (dto: CreateClientDto) => api.post('/clients', dto).then(r => r.data),
  })
}

// src/features/clients/components/client-form.tsx
export function ClientForm() {
  const { mutate, isPending } = useCreateClient() // ✅ consumes the hook
  // ...
}
```

```ts
// ❌ Wrong — useMutation/useQuery called directly inside a component
export function ClientForm() {
  const { mutate } = useMutation({ mutationFn: createClient }) // ❌
}
```

Hook location:
- Feature-specific: `src/features/<feature>/hooks/use-<action>.ts`
- Shared cross-feature: `src/hooks/use-<action>.ts`

## API integration

- All HTTP calls via an Axios instance configured in `src/lib/axios.ts`.
- Base URL: `import.meta.env.VITE_API_URL` (never hardcode).
- Auth token injected via Axios request interceptor.

## Environment variables

All env vars must be prefixed with `VITE_` to be exposed to the browser.

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:3000`) |

## Commands (run from `site/` directory)

```bash
pnpm dev        # Start dev server at http://localhost:5173
pnpm build      # Type-check + build for production
pnpm preview    # Preview production build
pnpm lint       # Run ESLint
```

## Do not

- Do not add `tailwind.config.js` or `tailwind.config.ts`.
- Do not use `@tailwind` directives in CSS.
- Do not install packages at the monorepo root — always `cd site && pnpm add <pkg>`.
- Do not use `default export` for components or utilities.
- Do not use `React.FC` type — use explicit props interfaces instead.
- Do not hardcode API URLs.
