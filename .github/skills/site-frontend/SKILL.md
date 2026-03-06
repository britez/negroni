---
name: site-frontend
description: >
  Skill for building and extending the Negroni SaaS frontend (site/).
  Use this skill when creating React components, pages, feature modules, custom hooks,
  Zustand stores, React Query data-fetching hooks, forms with Zod validation,
  TailwindCSS v4 utility styling, or Vite configuration.
  Activates for tasks like: scaffold a component, add a route, style a UI element,
  integrate an API call, set up a form, create a feature module, configure the dev server.
  Stack: Vite 7 · React 19 · TypeScript 5.9 · TailwindCSS 4 · React Query · Zustand · Zod.
compatibility: Requires Node.js >= 20 and pnpm >= 9. All commands run from site/.
metadata:
  author: negroni-team
  version: "1.0"
---

# Negroni Site — Frontend Skill

## When to use this skill

Use this skill for **any task involving `site/src/`**: creating or editing components,
pages, hooks, stores, feature modules, CSS, or Vite/TypeScript config.

For detailed code templates and patterns see [references/REFERENCE.md](references/REFERENCE.md).
For TailwindCSS v4 rules (critical differences from v3) see [references/tailwind-v4.md](references/tailwind-v4.md).

---

## Project layout

```
site/
├── src/
│   ├── main.tsx              ← React DOM entry point
│   ├── App.tsx               ← root component + router
│   ├── index.css             ← @import "tailwindcss" (NO @tailwind directives)
│   ├── components/
│   │   ├── ui/               ← primitive components (Button, Input, Card…)
│   │   └── shared/           ← domain-aware shared components
│   ├── features/             ← feature modules (agenda, clients, artists…)
│   │   └── <feature>/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── types.ts
│   │       └── index.ts      ← public API re-exports
│   ├── pages/                ← one file per route
│   ├── hooks/                ← global custom hooks (prefix: use)
│   ├── lib/                  ← axios.ts, react-query.ts
│   ├── store/                ← zustand stores (use-<domain>-store.ts)
│   ├── types/                ← shared TypeScript interfaces
│   └── utils/                ← pure utility functions
├── vite.config.ts
└── package.json
```

---

## Code rules (non-negotiable)

1. **Named exports only** — no `export default` for components or utilities.
2. **Props interface**: always `interface {Name}Props { … }`, never `React.FC`.
3. **Path alias**: use `@/` for `src/` (e.g. `import { api } from '@/lib/axios'`).
4. **No relative imports** deeper than 2 levels.
5. **No `tailwind.config.js`** — TailwindCSS v4 has no config file. See [tailwind-v4.md](references/tailwind-v4.md).
6. **No hardcoded URLs** — use `import.meta.env.VITE_API_URL`.
7. **pnpm only** — always `cd site && pnpm add <pkg>`, never from repo root.

---

## Step-by-step: creating a component

1. Determine the correct location:
   - Generic/reusable UI primitive → `src/components/ui/`
   - Domain-specific shared component → `src/components/shared/`
   - Feature-specific → `src/features/<feature>/components/`
2. Create `kebab-case.tsx` file with `PascalCase` named export.
3. Define `interface {Name}Props` above the function.
4. Style with Tailwind utility classes. No inline `style={{}}` for static values.
5. Export from the feature's `index.ts` if it's a feature component.

See [REFERENCE.md](references/REFERENCE.md#component-template) for the full template.

## Step-by-step: creating a feature module

1. Create `src/features/<feature>/` directory.
2. Add `components/`, `hooks/`, `types.ts`, `index.ts`.
3. Create data-fetching hooks with React Query in `hooks/use-<resource>.ts`.
4. Create Zustand store only for client/UI state in `src/store/use-<feature>-store.ts`.
5. Create the page view in `src/pages/<feature>.tsx` and wire to the router.

See [REFERENCE.md](references/REFERENCE.md#feature-templates) for scaffold templates.

## Step-by-step: integrating an API call

1. All HTTP via the Axios instance at `src/lib/axios.ts`.
2. Wrap in a **domain hook**: `useQuery` for reads → `use-<resource>.ts`; `useMutation` for writes → `use-<action>-<resource>.ts`.
3. Query key convention: `[resource, id?]` — e.g. `['clients', studioId]`.
4. **Never call `useQuery` / `useMutation` directly from a component** — always through a domain hook.
5. Co-locate the hook inside the feature: `src/features/<feature>/hooks/use-<action>.ts`.

See [REFERENCE.md](references/REFERENCE.md#react-query-templates) for templates.

---

## Commands (always run from `site/`)

```bash
pnpm dev        # dev server → http://localhost:5173
pnpm build      # tsc -b && vite build
pnpm lint       # eslint (flat config)
pnpm preview    # serve production build
```
