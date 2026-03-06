# IMPL-002 — Análisis de Implementación: Features Section

**Referencia US:** [US-002 — Features Section](../../docs/features/phase-0/US-002-features-section.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 2 puntos  
**Fecha de análisis:** 2026-03-05  

---

## 1. Resumen de la User Story

Sección que muestra los 6 módulos principales de Negroni en cards visuales. Aparece inmediatamente después del `HeroSection` y convierte el interés en intención de registro conectando cada feature con un pain point del dueño de estudio.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| Título | "Todo lo que tu estudio necesita" |
| Subtítulo | "De la agenda al portfolio, en una sola plataforma" |
| Cards | 6 cards: ícono + título + descripción |
| Layout | 1 col mobile / 2 col tablet / 3 col desktop |
| Hover | Borde ámbar o elevación suave en desktop |

---

## 2. Estructura de archivos a crear

```
site/src/
├── features/
│   └── landing/
│       ├── data/
│       │   ├── features.ts            ← Array de datos de cada feature
│       │   └── features.test.ts       ← Tests de integridad de los datos
│       ├── feature-card.tsx           ← Sub-componente: card individual
│       ├── feature-card.test.tsx      ← Tests de FeatureCard
│       ├── features-section.tsx       ← Componente principal de esta US
│       └── features-section.test.tsx  ← Tests de FeaturesSection
```

> `landing.tsx` en `pages/` se actualizará para incluir `<FeaturesSection />`.

---

## 3. Datos — `src/features/landing/data/features.ts`

### Tipo `Feature`

```ts
export interface Feature {
  id: string          // slug único, usado como key React
  icon: string        // emoji
  title: string
  description: string
}
```

### Array `FEATURES`

| id | icon | title | description |
|---|---|---|---|
| `agenda` | 🗓️ | Agenda inteligente | Turnos por artista, con confirmación automática al cliente |
| `clients` | 👤 | CRM de clientes | Ficha completa con historial, fotos, alergias y preferencias |
| `payments` | 💰 | Control de pagos | Señas, pagos y comisiones por artista en tiempo real |
| `artists` | 🎨 | Gestión de artistas | Invitá a tu equipo por email y configurá sus comisiones |
| `portfolio` | 🖼️ | Portfolio digital | Galería pública por artista y estudio, compartible con clientes |
| `reports` | 📊 | Reportes y métricas | Dashboard con el rendimiento de tu negocio en tiempo real |

### Tests de integridad de datos

- Exactamente 6 features.
- Cada feature tiene `id`, `icon`, `title` y `description` no vacíos.
- Los `id` son únicos.

---

## 4. Componente `FeatureCard` — `src/features/landing/feature-card.tsx`

### Props Interface

```tsx
interface FeatureCardProps {
  icon: string
  title: string
  description: string
}
```

### Estructura JSX

```
<article aria-label={title}>
  <div>           ← Ícono: emoji con tamaño grande
  <h3>            ← Título de la feature
  <p>             ← Descripción (máx. 2 líneas)
</article>
```

### Clases Tailwind

```tsx
// article
"group rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6
 transition-colors duration-200 hover:border-amber-500/50 hover:bg-zinc-900"

// ícono wrapper
"text-4xl mb-4 block"

// título
"text-lg font-semibold text-white mb-2"

// descripción
"text-sm text-zinc-400 leading-relaxed"
```

---

## 5. Componente `FeaturesSection` — `src/features/landing/features-section.tsx`

### Estructura JSX

```
<section id="features" aria-labelledby="features-headline">
  <div>                        ← Container max-w-7xl
    <div>                      ← Cabecera centrada
      <h2 id="features-headline">Todo lo que tu estudio necesita</h2>
      <p>De la agenda al portfolio…</p>
    </div>
    <div>                      ← Grid de cards
      {FEATURES.map(f => <FeatureCard key={f.id} {...f} />)}
    </div>
  </div>
</section>
```

### Layout Responsive

| Breakpoint | Grid |
|---|---|
| `< 768px` | `grid-cols-1` |
| `768px–1279px` | `md:grid-cols-2` |
| `≥ 1280px` | `lg:grid-cols-3` |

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
"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
```

---

## 6. Integración en `landing.tsx`

```tsx
import { HeroSection } from '@/features/landing/hero-section'
import { FeaturesSection } from '@/features/landing/features-section'

export function LandingPage() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <div id="pricing" />
      <div id="early-access" />
    </main>
  )
}
```

---

## 7. Criterios de Verificación (DoD técnico)

- [ ] `pnpm build` pasa sin errores TypeScript ni ESLint.
- [ ] 6 cards renderizadas con ícono, título y descripción.
- [ ] Grid responsive validado en 375px, 768px y 1280px+.
- [ ] Sin scroll horizontal en ningún breakpoint.
- [ ] Hover state visible en desktop (borde ámbar).
- [ ] Cobertura ≥ 90% en todos los archivos nuevos.
- [ ] Sin `tailwind.config.js` creado.

---

## 8. Orden de implementación sugerido

1. Crear `src/features/landing/data/features.ts` + tests.
2. Crear `src/features/landing/feature-card.tsx` + tests.
3. Crear `src/features/landing/features-section.tsx` + tests.
4. Actualizar `src/pages/landing.tsx` + tests.
5. Validar build y cobertura.

---

## 9. Dependencias con otras USs

| US | Relación | Estado |
|---|---|---|
| US-001 Hero Section | `FeaturesSection` se monta inmediatamente después | ✅ Completada |
| US-003 Pricing Section | Comparte el mismo `LandingPage` | 🔴 Pendiente |

---

_Documento generado para guiar la implementación de [US-002](../../docs/features/phase-0/US-002-features-section.md). Actualizar al finalizar la implementación._
