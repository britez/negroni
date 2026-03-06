# Negroni — Copilot Instructions

## What is this project?

**Negroni** is a multi-tenant SaaS ERP for tattoo studio management. It is a monorepo structured as follows:

- `site/` — Public marketing landing page + SaaS frontend app (Vite 7 + React 19 + TypeScript + TailwindCSS 4)
- `api/` — Backend REST API (NestJS 11 + TypeScript strict + MikroORM 6 + PostgreSQL 16)

## Monorepo structure

```
negroni/
├── .github/
│   ├── copilot-instructions.md          ← this file
│   ├── instructions/
│   │   ├── site.instructions.md         ← rules for site/** (React + Tailwind)
│   │   └── api.instructions.md          ← rules for api/** (NestJS + MikroORM)
│   └── skills/
│       ├── site-frontend/               ← frontend skill + evals + references
│       └── api-backend/                 ← backend skill + evals + references
├── site/                         ← Vite + React frontend
│   ├── src/
│   │   ├── main.tsx              ← entry point
│   │   ├── App.tsx               ← root component
│   │   ├── index.css             ← global styles (TailwindCSS v4 import here)
│   │   ├── assets/
│   │   ├── components/           ← reusable UI components
│   │   ├── features/             ← feature modules (agenda, clients, artists…)
│   │   ├── hooks/                ← custom React hooks
│   │   ├── lib/                  ← axios, react-query config
│   │   ├── pages/                ← route-level views
│   │   ├── store/                ← Zustand global state
│   │   ├── types/                ← shared TypeScript types
│   │   └── utils/                ← utility functions
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── api/                          ← NestJS backend (pending scaffold)
├── docker-compose.yml            ← PostgreSQL + Redis (pending)
├── .env.example
└── README.md
```

## Key domain concepts

- **Studio** — Multi-tenant unit. Each studio has one `Founder/Host` who created it.
- **Founder/Host** — The studio owner. Full permissions over their tenant.
- **Artist** — Invited by the Founder via email. Manages their own agenda, clients, and portfolio.
- **Client** — End customer of the tattoo studio. Has history, photos, medical notes.
- **Appointment** — A tattoo session. Has status lifecycle: pending → confirmed → in_progress → completed → cancelled.
- **StudioMembership** — Join table linking an Artist (User) to a Studio, with `status` and `commission_pct`.

## Package manager

Always use **pnpm**. Never use npm or yarn.

- Install root deps: `pnpm install` (from repo root)
- Install site deps: `cd site && pnpm install`
- Run site dev server: `cd site && pnpm dev`
- Build site: `cd site && pnpm build`
- Lint site: `cd site && pnpm lint`

## Code conventions

- **Language**: TypeScript everywhere. Never use plain JS files in this project.
- **Files**: `kebab-case` for all file and folder names.
- **Components**: `PascalCase` for React component files and exports.
- **Functions/variables**: `camelCase`.
- **Constants**: `UPPER_SNAKE_CASE`.
- **Imports**: use path alias `@/` for `src/` when configured. Absolute imports over relative when more than 2 levels deep.
- **Exports**: prefer named exports over default exports for components and utilities.

## Git conventions (Conventional Commits)

```
feat(scope): short description
fix(scope): short description
chore(deps): update dependencies
docs(readme): update documentation
```

Scopes: `site`, `api`, `auth`, `agenda`, `clients`, `artists`, `billing`, `portfolio`, `inventory`, `reports`.

## Important: Do not

- Do not install packages at the repo root unless they are workspace-level tools.
- Do not add `tailwind.config.js` — Negroni uses TailwindCSS v4 which does not use a config file.
- Do not use `@tailwind base/components/utilities` directives — TailwindCSS v4 uses `@import "tailwindcss"` in CSS.
- Do not use `class-variance-authority` or `clsx` unless explicitly added to `package.json`.
