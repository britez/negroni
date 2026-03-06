# TailwindCSS v4 — Reglas críticas para Negroni

## TailwindCSS v4 es fundamentalmente distinto a v3

Esta referencia existe porque los modelos de IA tienen fuerte sesgo hacia la sintaxis v3.
**Siempre seguir estas reglas al trabajar con `site/`.**

---

## CSS entry point

```css
/* ✅ CORRECTO — src/index.css */
@import "tailwindcss";

@theme {
  --color-brand: #f97316;
  --color-brand-dark: #ea580c;
  --font-sans: 'Inter', system-ui, sans-serif;
}
```

```css
/* ❌ INCORRECTO — v3 legacy, NO usar */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## No existe tailwind.config.js

```
❌ No crear: tailwind.config.js
❌ No crear: tailwind.config.ts
❌ No crear: tailwind.config.cjs
```

La configuración de tema (colores, fuentes, breakpoints) se define directamente
en CSS con `@theme { }` dentro de `src/index.css`.

---

## Vite plugin

```ts
// ✅ CORRECTO — vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

```ts
// ❌ INCORRECTO — postcss plugin de v3
import tailwindcss from 'tailwindcss'        // no usar
import autoprefixer from 'autoprefixer'       // no usar
```

No existe `postcss.config.js` en este proyecto.

---

## Definición de tokens de diseño con @theme

```css
/* src/index.css */
@import "tailwindcss";

@theme {
  /* Colores de marca Negroni */
  --color-brand-50: #fff7ed;
  --color-brand-100: #ffedd5;
  --color-brand-500: #f97316;
  --color-brand-600: #ea580c;
  --color-brand-900: #7c2d12;

  /* Tipografía */
  --font-sans: 'Inter Variable', system-ui, sans-serif;

  /* Border radius custom */
  --radius-studio: 0.75rem;
}
```

Los tokens definidos en `@theme` se usan como clases de Tailwind:
- `--color-brand-500` → clase `bg-brand-500`, `text-brand-500`, `border-brand-500`
- `--font-sans` → clase `font-sans`
- `--radius-studio` → clase `rounded-studio`

---

## CSS personalizado con @layer

```css
/* ✅ CORRECTO en v4 */
@layer components {
  .btn-primary {
    @apply rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600;
  }
}
```

---

## Instalación (siempre dentro de site/)

```bash
# ✅ CORRECTO
cd site && pnpm add tailwindcss @tailwindcss/vite

# ❌ INCORRECTO — instala en el root del monorepo
pnpm add tailwindcss @tailwindcss/vite
```

Paquetes necesarios:
- `tailwindcss` ^4.x
- `@tailwindcss/vite` ^4.x

**No instalar:**
- `@tailwindcss/postcss` (es para postcss, no para vite)
- `autoprefixer` (incluido en v4)
- `postcss` (no necesario con el plugin de vite)

---

## Clases de utilidad — iguales a v3

Las clases de utilidad (`bg-*`, `text-*`, `flex`, `grid`, `p-*`, `m-*`, etc.) son idénticas a v3.
El cambio está **solo en la configuración y el tooling**, no en las clases HTML/JSX.

```tsx
// ✅ Clases de utilidad — igual que siempre
<div className="flex items-center gap-4 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-lg font-semibold text-zinc-900">Título</h2>
</div>
```
