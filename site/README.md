# 🍊 Negroni — Site (Frontend)

> Landing page pública + aplicación SaaS de gestión para estudios de tatuaje.  
> **Stack:** Vite 7 · React 19 · TypeScript 5.9 · TailwindCSS 4

---

## Stack tecnológico

| Herramienta | Versión | Rol |
|---|---|---|
| [Vite](https://vite.dev) | ^7.3 | Build tool y dev server |
| [React](https://react.dev) | ^19.2 | UI library |
| [TypeScript](https://www.typescriptlang.org) | ~5.9 | Tipado estático |
| [TailwindCSS](https://tailwindcss.com) | ^4.2 | Estilos — via `@tailwindcss/vite`, **sin config file** |
| [React Router](https://reactrouter.com) | v6 | Routing client-side |
| [React Query](https://tanstack.com/query) | v5 | Server state y llamadas a la API |
| [Zustand](https://zustand-demo.pmnd.rs) | v5 | Client/UI state global |
| [React Hook Form](https://react-hook-form.com) | v7 | Manejo de formularios |
| [Zod](https://zod.dev) | v3 | Validación de esquemas |
| [Axios](https://axios-http.com) | v1 | Cliente HTTP |

---

## Comandos

> Todos los comandos se ejecutan desde el directorio `site/`.

```bash
pnpm dev        # Inicia el dev server → http://localhost:5173
pnpm build      # Type-check + build de producción → dist/
pnpm preview    # Preview del build de producción
pnpm lint       # Ejecuta ESLint (flat config)
```

**Package manager:** siempre usar `pnpm`. Nunca `npm` ni `yarn`.

```bash
# Instalar una dependencia
cd site && pnpm add <paquete>

# Instalar una devDependency
cd site && pnpm add -D <paquete>
```

---

## Estructura del proyecto

```
site/src/
├── main.tsx              ← Bootstrap de React DOM
├── App.tsx               ← Componente raíz + router
├── index.css             ← @import "tailwindcss" + tokens @theme
├── assets/               ← Imágenes, íconos, fuentes estáticas
│
├── components/
│   ├── ui/               ← Primitivos de UI (Button, Input, Card, Modal…)
│   └── shared/           ← Componentes de dominio compartidos (Footer, Navbar…)
│
├── features/             ← Módulos por funcionalidad
│   ├── landing/          ← Hero, Features, Pricing, FAQ, Early Access Form
│   ├── auth/             ← Login form, Register form
│   ├── agenda/           ← Calendario y gestión de turnos
│   ├── artists/          ← Perfiles y gestión de artistas
│   ├── clients/          ← CRM: listado, detalle, historial
│   ├── billing/          ← Pagos, señas, comprobantes
│   ├── portfolio/        ← Galería, carga de imágenes
│   ├── inventory/        ← Control de stock
│   └── reports/          ← Gráficos y analytics
│
├── pages/                ← Vistas por ruta (una por archivo)
├── hooks/                ← Custom hooks globales (prefijo `use`)
├── lib/                  ← Configuración de axios y react-query
├── store/                ← Zustand stores (un archivo por dominio)
├── types/                ← Interfaces TypeScript compartidas
└── utils/                ← Funciones utilitarias puras
```

Cada feature module sigue esta estructura interna:

```
src/features/<feature>/
├── components/           ← Componentes del módulo
├── hooks/                ← use-<resource>.ts (queries y mutations)
├── types.ts              ← Interfaces del módulo
└── index.ts              ← Re-exports de la API pública del módulo
```

---

## TailwindCSS v4 — Diferencias críticas con v3

> ⚠️ TailwindCSS v4 es fundamentalmente distinto a v3. Seguir estas reglas sin excepción.

**✅ Correcto — `src/index.css`:**
```css
@import "tailwindcss";

@theme {
  --color-brand: #f97316;
  --color-brand-dark: #ea580c;
  --font-sans: 'Inter', system-ui, sans-serif;
}
```

**❌ Incorrecto — directivas v3 (NO usar):**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**✅ Correcto — `vite.config.ts`:**
```ts
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

- **No existe `tailwind.config.js`** en este proyecto — no crear ninguno.
- Los tokens de diseño (colores, fuentes, etc.) van en el bloque `@theme {}` dentro de `index.css`.
- Ver referencia completa: [`../.github/skills/site-frontend/references/tailwind-v4.md`](../.github/skills/site-frontend/references/tailwind-v4.md)

---

## Convenciones de código

### Componentes
```tsx
// ✅ Correcto
interface ArtistCardProps {
  name: string
  styles: string[]
}

export function ArtistCard({ name, styles }: ArtistCardProps) {
  return <div className="rounded-xl p-4">...</div>
}
```

- **Named exports** siempre. Nunca `export default` para componentes o utilidades.
- Props interface llamada `{ComponentName}Props`, definida arriba de la función.
- Nunca usar `React.FC`.
- Clases de Tailwind directamente en JSX. Sin `style={{}}` para valores estáticos.

### Imports
- Alias `@/` para todo lo que esté dentro de `src/`.
- Sin imports relativos de más de 2 niveles (`../../`).

### Nombres de archivos
| Tipo | Convención | Ejemplo |
|---|---|---|
| Archivos / carpetas | `kebab-case` | `artist-card.tsx` |
| Componentes React | `PascalCase` (export) | `ArtistCard` |
| Hooks | prefijo `use` | `useClients` |
| Stores Zustand | `use-<domain>-store.ts` | `use-auth-store.ts` |
| Constantes globales | `UPPER_SNAKE_CASE` | `API_BASE_URL` |

---

## Integración con la API

- Todas las llamadas HTTP van por la instancia de Axios en `src/lib/axios.ts`.
- URL base: `import.meta.env.VITE_API_URL` (nunca hardcodeada).
- El token JWT se inyecta en cada request mediante un request interceptor.
- **Server state** (datos de la API): React Query — nunca llamar `api` directo desde un componente.
- **Client/UI state**: Zustand stores en `src/store/`.
- **Formularios**: React Hook Form + validación Zod.

```ts
// Ejemplo de query hook
export function useClients(studioId: string) {
  return useQuery<Client[]>({
    queryKey: ['clients', studioId],
    queryFn: () => api.get(`/studios/${studioId}/clients`).then(r => r.data),
    enabled: !!studioId,
  })
}
```

---

## Variables de entorno

Todas las variables deben tener el prefijo `VITE_` para ser accesibles en el browser.

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base del backend | `http://localhost:3000` |
| `VITE_EARLY_ACCESS_FORM_URL` | Servicio de formulario early access | `https://formspree.io/f/xxx` |
| `VITE_PLAUSIBLE_DOMAIN` | Dominio registrado en Plausible Analytics | `negroni.app` |

Copiar `.env.example` (en la raíz del monorepo) y completar los valores:

```bash
cp ../.env.example ../.env
```

---

## Multi-tenancy y roles

La app maneja dos roles:

| Rol | Descripción |
|---|---|
| **Founder / Host** | Crea y administra el estudio. Acceso total al tenant. |
| **Artist** | Invitado por el Founder vía email. Gestiona su propia agenda, clientes y portfolio. |

Cada `studio` es un tenant aislado. Todos los recursos llevan `studio_id` y el backend valida el acceso por rol mediante JWT + RBAC.

---

## Roadmap del frontend

| Fase | Estado | Descripción |
|---|:---:|---|
| **Fase 0** — Landing & Presencia | 🔄 En curso | Landing page, early access form, SEO, deploy |
| **Fase 1** — Setup & Fundaciones | ⬜ Pendiente | Router, layouts, auth guards, estructura base |
| **Fase 2** — MVP Core | ⬜ Pendiente | Agenda, CRM, Artistas, Facturación, Dashboard |
| **Fase 3** — Enriquecimiento | ⬜ Pendiente | Portfolio, Inventario, Reportes, Notificaciones |
| **Fase 4** — Crecimiento | ⬜ Pendiente | Billing/Stripe, PWA, WhatsApp, Instagram |

Ver historias de usuario detalladas en [`../docs/features/`](../docs/features/).

---

## Referencias internas

| Recurso | Descripción |
|---|---|
| [`../.github/copilot-instructions.md`](../.github/copilot-instructions.md) | Instrucciones generales del monorepo |
| [`../.github/instructions/site.instructions.md`](../.github/instructions/site.instructions.md) | Instrucciones de código para `site/**` |
| [`../.github/skills/site-frontend/SKILL.md`](../.github/skills/site-frontend/SKILL.md) | Skill de Copilot para el frontend |
| [`../.github/skills/site-frontend/references/REFERENCE.md`](../.github/skills/site-frontend/references/REFERENCE.md) | Templates de componentes, hooks, stores |
| [`../.github/skills/site-frontend/references/tailwind-v4.md`](../.github/skills/site-frontend/references/tailwind-v4.md) | Reglas críticas de TailwindCSS v4 |
| [`../docs/features/phase-0/`](../docs/features/phase-0/) | User stories de la Fase 0 |
