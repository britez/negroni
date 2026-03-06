# IMPL-003 — Análisis de Implementación: Pricing Section

**Referencia US:** [US-003 — Pricing Section](../../docs/features/phase-0/US-003-pricing-section.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  
**Fecha de análisis:** 2026-03-05  

---

## 1. Resumen de la User Story

Sección de precios con 4 planes (Free, Pro, Studio, Enterprise) que aparece al hacer click en "Ver planes" desde el hero. El objetivo es convertir visitantes a registros, con el menor rozamiento posible hacia el plan Free y visibilidad del valor del upgrade.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| Título | "Planes para cada estudio" |
| Subtítulo | "Empezá gratis. Escalá cuando lo necesites." |
| Cards | 4 planes con precio, features y CTA |
| Destacado | Plan Pro con badge "Más popular" |
| Nota legal | "Precios en pesos argentinos. Sin tarjeta de crédito para el plan Free." |
| Layout | 1 col mobile / 2 col tablet / 4 col desktop |

---

## 2. Estructura de archivos a crear

```
site/src/
├── features/
│   └── landing/
│       ├── data/
│       │   ├── plans.ts               ← Array de datos de cada plan
│       │   └── plans.test.ts          ← Tests de integridad de los datos
│       ├── pricing-card.tsx           ← Sub-componente: card individual de plan
│       ├── pricing-card.test.tsx      ← Tests de PricingCard
│       ├── pricing-section.tsx        ← Componente principal de esta US
│       └── pricing-section.test.tsx   ← Tests de PricingSection
```

---

## 3. Datos — `src/features/landing/data/plans.ts`

### Tipo `Plan`

```ts
export interface Plan {
  id: string             // slug único: 'free' | 'pro' | 'studio' | 'enterprise'
  name: string
  price: string          // "$0", "$12.000", "$25.000", "A convenir"
  priceNote?: string     // "/ mes"
  artists: string
  storage: string
  features: string[]     // lista de features incluidas
  isFeatured?: boolean   // true para Pro
  ctaLabel: string
  ctaHref: string
}
```

### Tabla de planes

| id | name | price | priceNote | artists | storage | isFeatured |
|---|---|---|---|---|---|---|
| `free` | Free | $0 | / mes | 1 artista | 500 MB | — |
| `pro` | Pro | $12.000 | / mes | Hasta 5 | 5 GB | ✅ |
| `studio` | Studio | $25.000 | / mes | Hasta 15 | 20 GB | — |
| `enterprise` | Enterprise | A convenir | — | Ilimitados | Ilimitado | — |

### CTAs

| Plan | ctaLabel | ctaHref |
|---|---|---|
| Free | Comenzar gratis | `#early-access` |
| Pro | Elegir plan | `#early-access?plan=pro` |
| Studio | Elegir plan | `#early-access?plan=studio` |
| Enterprise | Contactar ventas | `mailto:ventas@negroni.app` |

---

## 4. Componente `PricingCard` — `src/features/landing/pricing-card.tsx`

### Props Interface

```tsx
interface PricingCardProps {
  id: string
  name: string
  price: string
  priceNote?: string
  artists: string
  storage: string
  features: string[]
  isFeatured?: boolean
  ctaLabel: string
  ctaHref: string
}
```

### Estructura JSX

```
<article aria-label={`Plan ${name}`}>
  {isFeatured && <span>Más popular</span>}   ← Badge
  <div>                                       ← Cabecera: nombre + precio
    <h3>{name}</h3>
    <div>
      <span>{price}</span>
      {priceNote && <span>{priceNote}</span>}
    </div>
  </div>
  <ul>                                        ← Lista de features
    {features.map(f => <li>✅ {f}</li>)}
    <li>Artistas: {artists}</li>
    <li>Storage: {storage}</li>
  </ul>
  <a href={ctaHref}>{ctaLabel}</a>            ← CTA como <a> (no Button) para href externo
</article>
```

### Variantes visuales

| Estado | Clases del `article` |
|---|---|
| Normal | `bg-zinc-900 border border-zinc-800 rounded-2xl p-6` |
| Featured (Pro) | `bg-zinc-900 border-2 border-amber-500 rounded-2xl p-6 relative` |

### Badge "Más popular"

```tsx
// Posicionado en la parte superior de la card
"absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full
 bg-amber-500 text-black text-xs font-bold whitespace-nowrap"
```

### CTA

- Plan Free y pagos → `<a href={ctaHref}>` con clases de `Button primary/secondary`.
- Enterprise → `<a href="mailto:...">` con clases de `Button ghost`.
- Usar `asChild`-pattern o directamente `<a>` con clases Tailwind equivalentes.

---

## 5. Componente `PricingSection` — `src/features/landing/pricing-section.tsx`

### Estructura JSX

```
<section id="pricing" aria-labelledby="pricing-headline">
  <div>                         ← Container max-w-7xl
    <div>                       ← Header centrado
      <h2 id="pricing-headline">Planes para cada estudio</h2>
      <p>Empezá gratis. Escalá cuando lo necesites.</p>
    </div>
    <div>                       ← Grid de cards
      {PLANS.map(p => <PricingCard key={p.id} {...p} />)}
    </div>
    <p>                         ← Nota legal
      Precios en pesos argentinos. Sin tarjeta de crédito para el plan Free.
    </p>
  </div>
</section>
```

### Layout Responsive

| Breakpoint | Grid |
|---|---|
| `< 768px` | `grid-cols-1` |
| `768px–1279px` | `md:grid-cols-2` |
| `≥ 1280px` | `lg:grid-cols-4` |

### Clases Tailwind clave

```tsx
// Sección
"bg-zinc-950 py-24 lg:py-32"

// Container
"mx-auto max-w-7xl px-6"

// Header
"text-center mb-16"

// Título
"text-3xl lg:text-4xl font-extrabold text-white"

// Subtítulo
"mt-4 text-lg text-zinc-400"

// Grid
"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start"

// Nota legal
"mt-10 text-center text-sm text-zinc-500"
```

---

## 6. Integración en `landing.tsx`

```tsx
import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'
import { PricingSection } from '@/features/landing/pricing-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <PricingSection />
      {/* US-005: EarlyAccessForm — anchor placeholder */}
      <div id="early-access" />
    </main>
  )
}
```

> `PricingSection` incluye el `id="pricing"` directamente en la sección, por lo que se elimina el placeholder `<div id="pricing" />`.

---

## 7. Criterios de Verificación (DoD técnico)

- [ ] `pnpm build` pasa sin errores TypeScript ni ESLint.
- [ ] 4 cards renderizadas con nombre, precio, features y CTA.
- [ ] Plan Pro tiene badge "Más popular" y borde ámbar.
- [ ] CTAs apuntan a los hrefs correctos.
- [ ] Nota legal visible debajo del grid.
- [ ] Grid responsive: 1/2/4 columnas según breakpoint.
- [ ] Cobertura ≥ 90% en todos los archivos nuevos.

---

## 8. Orden de implementación sugerido

1. Crear `src/features/landing/data/plans.ts` + tests.
2. Crear `src/features/landing/pricing-card.tsx` + tests.
3. Crear `src/features/landing/pricing-section.tsx` + tests.
4. Actualizar `src/pages/landing.tsx` + tests.
5. Validar build y cobertura.

---

## 9. Dependencias con otras USs

| US | Relación | Estado |
|---|---|---|
| US-001 Hero Section | CTA "Ver planes" apunta a `#pricing` (ya resuelto) | ✅ Completada |
| US-002 Features Section | Sección anterior en el flujo de la landing | ✅ Completada |
| US-005 Early Access Form | Todos los CTAs de planes apuntan a `#early-access` | 🔴 Pendiente |

---

_Documento generado para guiar la implementación de [US-003](../../docs/features/phase-0/US-003-pricing-section.md). Actualizar al finalizar la implementación._
