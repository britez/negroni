# IMPL-001 — Análisis de Implementación: Hero Section

**Referencia US:** [US-001 — Hero Section](../../docs/features/phase-0/US-001-hero-section.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  
**Fecha de análisis:** 2026-03-05  

---

## 1. Resumen de la User Story

El objetivo de esta US es construir la **sección hero** de la landing page de Negroni. Es el primer elemento visible al ingresar al sitio y debe comunicar el valor central del producto en menos de 5 segundos, dirigido a dueños de estudios de tatuaje.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| Headline | "Gestiona tu estudio de tattoo desde un solo lugar" |
| Subheadline | Máx. 2 líneas con beneficio principal |
| CTA primario | "Comenzar gratis" → scroll/link a `#early-access` (US-005) |
| CTA secundario | "Ver planes" → scroll/link a `#pricing` (US-003) |
| Visual | Mock del dashboard o ilustración representativa |
| Responsive | Mobile-first: 375px / 768px / 1280px+ |

---

## 2. Estructura de archivos a crear

```
site/src/
├── components/
│   └── ui/
│       └── button.tsx                 ← Componente Button reutilizable (primitivo)
├── features/
│   └── landing/
│       ├── hero-section.tsx           ← Componente principal de esta US
│       └── hero-visual.tsx            ← Sub-componente: visual/mock del dashboard
└── pages/
    └── landing.tsx                    ← Página raíz que ensambla todas las secciones
```

> **Nota:** `App.tsx` montará `<LandingPage />`. Las otras secciones (US-002 a US-008) se irán agregando a `landing.tsx` en sus respectivas USs.

---

## 3. Componente `Button` — `src/components/ui/button.tsx`

Este primitivo es requerido por la US y debe soportar las variantes `primary` y `secondary` (outline/ghost) con jerarquía visual clara.

### Props Interface

```tsx
type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  asChild?: boolean       // para composición con <a> o <Link>
}
```

### Clases Tailwind por variante

| Variante | Clases base |
|---|---|
| `primary` | `bg-amber-500 text-black font-semibold hover:bg-amber-400 focus-visible:ring-amber-500` |
| `secondary` | `border border-amber-500 text-amber-500 bg-transparent hover:bg-amber-500/10` |
| `ghost` | `text-white/70 hover:text-white hover:bg-white/5` |

### Tamaños

| Size | Clases |
|---|---|
| `sm` | `px-4 py-2 text-sm rounded-md` |
| `md` | `px-6 py-3 text-base rounded-lg` |
| `lg` | `px-8 py-4 text-lg rounded-xl` |

---

## 4. Componente `HeroSection` — `src/features/landing/hero-section.tsx`

### Estructura JSX propuesta

```
<section id="hero">
  <div>                          ← Container centrado, max-w-7xl
    <div>                        ← Grid 2 columnas en desktop / 1 columna en mobile
      <!-- Columna izquierda: contenido -->
      <div>
        <h1>Gestiona tu estudio…</h1>
        <p>Subheadline…</p>
        <div>                    ← Fila de CTAs
          <Button variant="primary" size="lg">Comenzar gratis</Button>
          <Button variant="secondary" size="lg">Ver planes</Button>
        </div>
      </div>
      <!-- Columna derecha: visual -->
      <HeroVisual />
    </div>
  </div>
</section>
```

### Layout Responsive

| Breakpoint | Comportamiento |
|---|---|
| `< 768px` (mobile) | 1 columna. Visual debajo del texto. Headline 32px (`text-4xl`). |
| `768px–1279px` (tablet) | 1 columna con visual reducido. |
| `≥ 1280px` (desktop) | 2 columnas (60/40). Headline 56px (`text-6xl`). Todo above the fold. |

### Clases Tailwind clave

```tsx
// Sección
"relative bg-zinc-950 min-h-screen flex items-center overflow-hidden"

// Container
"mx-auto max-w-7xl px-6 py-24 lg:py-32"

// Grid
"grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"

// Headline
"text-4xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight"

// Subheadline
"mt-6 text-lg lg:text-xl text-zinc-400 max-w-lg leading-relaxed"

// CTA row
"mt-10 flex flex-col sm:flex-row gap-4"
```

### Efecto de fondo (opcional, sin librerías externas)

Un gradiente radial en CSS puro como acento visual de la identidad naranja/ámbar:

```css
/* En index.css usando @theme o directamente */
.hero-glow {
  background: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(245,158,11,0.15), transparent);
}
```

---

## 5. Componente `HeroVisual` — `src/features/landing/hero-visual.tsx`

Hasta disponer del diseño final, se implementa un **placeholder estructurado** que simula el aspecto de un dashboard:

- Fondo `bg-zinc-900` con `border border-zinc-800` y `rounded-2xl`.
- Barra de título tipo "ventana" con tres círculos de colores.
- Filas de métricas falsas (skeleton) con colores amber/zinc.
- Imagen en formato WebP cuando esté disponible (`/public/assets/hero-dashboard.webp`).

**Formato de la imagen (cuando esté disponible):**

```tsx
<img
  src="/assets/hero-dashboard.webp"
  alt="Dashboard de Negroni — gestión de estudio de tatuaje"
  width={640}
  height={400}
  loading="eager"   // above the fold → no lazy
  decoding="async"
/>
```

> ⚠️ No usar `loading="lazy"` en imágenes above the fold — penaliza el LCP (Core Web Vitals).

---

## 6. Design Tokens — TailwindCSS v4

Definir en `site/src/index.css` dentro del bloque `@theme {}`:

```css
@import "tailwindcss";

@theme {
  /* Paleta de marca */
  --color-brand-primary: oklch(75% 0.18 75);      /* amber-500 Negroni */
  --color-brand-dark:    oklch(12% 0.01 260);     /* zinc-950 fondo oscuro */
  --color-brand-surface: oklch(16% 0.01 260);     /* zinc-900 superficies */

  /* Tipografía */
  --font-family-display: 'Inter', ui-sans-serif, system-ui, sans-serif;

  /* Espaciado hero */
  --spacing-hero-top: 6rem;
}
```

---

## 7. Integración en `App.tsx` y `landing.tsx`

### `src/pages/landing.tsx`

```tsx
import { HeroSection } from '@/features/landing/hero-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      {/* US-002: FeaturesSection */}
      {/* US-003: PricingSection */}
      {/* US-005: EarlyAccessForm */}
    </main>
  )
}
```

### `src/App.tsx`

```tsx
import { LandingPage } from '@/pages/landing'

function App() {
  return <LandingPage />
}

export default App
```

---

## 8. Scroll suave a secciones

Los CTAs usan `href` con anchor `#early-access` y `#pricing`. El scroll suave se activa con CSS en `index.css`:

```css
html {
  scroll-behavior: smooth;
}
```

No se necesita lógica JS para este comportamiento básico.

---

## 9. Accesibilidad (A11y)

| Elemento | Requisito |
|---|---|
| `<section>` | Debe tener `aria-label="Hero"` o `aria-labelledby` apuntando al `<h1>` |
| `<h1>` | Único en la página. Contiene el headline principal. |
| Botones/links | Texto descriptivo y suficiente contraste (ratio ≥ 4.5:1) |
| Imagen del visual | `alt` descriptivo. Si es decorativa: `alt=""` con `role="presentation"` |
| Foco visible | `focus-visible:ring-2 focus-visible:ring-amber-500` en botones |

---

## 10. TypeScript — Tipos relevantes

```ts
// src/types/landing.ts (si se necesita compartir props entre secciones)
export interface LandingSectionProps {
  id?: string
  className?: string
}
```

---

## 11. Criterios de Verificación (DoD técnico)

- [ ] `pnpm build` pasa sin errores TypeScript ni ESLint.
- [ ] Sin `any` implícito en el código generado.
- [ ] Componente visible en `http://localhost:5173` al correr `pnpm dev`.
- [ ] Responsive validado en DevTools: 375px (iPhone SE), 768px (iPad), 1280px (desktop).
- [ ] Headline visible sin scroll en viewport 1280×800.
- [ ] Ambos CTAs hacen scroll a sus secciones destino (pueden ser `#early-access` y `#pricing` como anchors vacíos de momento).
- [ ] Contraste de color headline blanco sobre `zinc-950` supera ratio 4.5:1.
- [ ] Sin imágenes externas — sólo assets locales o placeholder inline.
- [ ] Sin `tailwind.config.js` creado.
- [ ] Sin `@tailwind` directives en CSS.

---

## 12. Orden de implementación sugerido

1. Crear `src/components/ui/button.tsx` con las 3 variantes.
2. Crear `src/pages/landing.tsx` con estructura mínima.
3. Crear `src/features/landing/hero-visual.tsx` (placeholder).
4. Crear `src/features/landing/hero-section.tsx` componiendo los anteriores.
5. Actualizar `src/App.tsx` para montar `<LandingPage />`.
6. Actualizar `src/index.css` con `@theme {}` tokens y `scroll-behavior`.
7. Validar build y responsive.

---

## 13. Dependencias con otras USs

| US | Relación | Estado |
|---|---|---|
| US-003 Pricing Section | El CTA "Ver planes" requiere el anchor `#pricing` | 🔴 Pendiente |
| US-005 Early Access Form | El CTA "Comenzar gratis" requiere el anchor `#early-access` | 🔴 Pendiente |
| US-009 SEO Básico | El `<h1>` de esta sección es clave para el SEO on-page | 🔴 Pendiente |

> **Decisión de bloqueo:** Para no bloquear el desarrollo, los anchors `#pricing` y `#early-access` se pueden agregar como secciones vacías con `id` en `landing.tsx` hasta que sus respectivas USs sean implementadas.

---

_Documento generado para guiar la implementación de [US-001](../../docs/features/phase-0/US-001-hero-section.md). Actualizar al finalizar la implementación._
