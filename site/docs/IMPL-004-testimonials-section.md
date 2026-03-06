# IMPL-004 — Análisis de Implementación: Testimonials Section

**Referencia US:** [US-004 — Testimonials Section](../../docs/features/phase-0/US-004-testimonials-section.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🟡 Media  
**Estimación:** 2 puntos  
**Fecha de análisis:** 2026-03-05  

---

## 1. Resumen de la User Story

Sección de social proof con 3 testimonios placeholder (se reemplazarán por reales en Fase 1). Aparece después de la sección de precios para reducir la fricción de conversión antes del formulario de early access.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| Título | "Lo que dicen los estudios que ya usan Negroni" |
| Cards | 3 testimonios con avatar, nombre, rol/estudio y cita |
| Badge | "Early adopter" en cada card |
| Layout | 3 cols desktop / 1 col mobile (apiladas) |
| TODO | Comentario en código para reemplazar en Fase 1 |

---

## 2. Estructura de archivos a crear

```
site/src/
├── features/
│   └── landing/
│       ├── data/
│       │   ├── testimonials.ts            ← Array de datos placeholder
│       │   └── testimonials.test.ts       ← Tests de integridad
│       ├── testimonial-card.tsx           ← Sub-componente: card individual
│       ├── testimonial-card.test.tsx
│       ├── testimonials-section.tsx       ← Componente principal
│       └── testimonials-section.test.tsx
```

---

## 3. Datos — `src/features/landing/data/testimonials.ts`

### Tipo `Testimonial`

```ts
export interface Testimonial {
  id: string
  name: string
  role: string
  studio: string
  city: string
  quote: string
  avatarInitials: string   // fallback: primeras letras del nombre
  avatarColor: string      // clase Tailwind de bg-color para el avatar
}
```

### Testimonios placeholder

| id | name | role | studio | city |
|---|---|---|---|---|
| `valentina` | Valentina Torres | Founder | Black Mamba Tattoo Studio | CABA |
| `rodrigo` | Rodrigo Cáceres | Founder | Inkside Estudio | Córdoba |
| `laura` | Laura Méndez | Host | Línea Fina Tattoo | Rosario |

> `// TODO: reemplazar con testimonios reales en Fase 1`

---

## 4. Componente `TestimonialCard` — `src/features/landing/testimonial-card.tsx`

### Props Interface

```tsx
interface TestimonialCardProps {
  name: string
  role: string
  studio: string
  city: string
  quote: string
  avatarInitials: string
  avatarColor: string
}
```

### Estructura JSX

```
<figure aria-label={`Testimonio de ${name}`}>
  <!-- Comillas decorativas grandes -->
  <span aria-hidden="true">"</span>

  <blockquote>
    <p>{quote}</p>
  </blockquote>

  <figcaption>
    <!-- Avatar circular con iniciales -->
    <div aria-hidden="true">{avatarInitials}</div>
    <div>
      <span>{name}</span>
      <span>{role} · {studio}, {city}</span>
    </div>
    <span>Early adopter</span>
  </figcaption>
</figure>
```

### Clases Tailwind clave

```tsx
// figure
"rounded-2xl bg-zinc-900 p-6 flex flex-col gap-4"

// comillas
"text-5xl font-serif text-amber-500/60 leading-none -mb-2"

// blockquote p
"text-zinc-300 text-base leading-relaxed italic"

// avatar
"w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"

// nombre
"text-white font-semibold text-sm"

// rol/estudio
"text-zinc-500 text-xs"

// badge
"text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700"
```

---

## 5. Componente `TestimonialsSection` — `src/features/landing/testimonials-section.tsx`

### Layout Responsive

| Breakpoint | Grid |
|---|---|
| `< 768px` | `grid-cols-1` (apiladas) |
| `≥ 1024px` | `lg:grid-cols-3` |

### Clases Tailwind clave

```tsx
// Sección
"bg-zinc-900/30 py-24 lg:py-32"

// Título
"text-3xl lg:text-4xl font-extrabold text-white text-center"

// Grid
"grid grid-cols-1 lg:grid-cols-3 gap-6"
```

---

## 6. Integración en `landing.tsx`

```tsx
<main>
  <HeroSection />
  <FeaturesSection />
  <PricingSection />
  <TestimonialsSection />
  <div id="early-access" />
</main>
```

---

## 7. Criterios de Verificación (DoD técnico)

- [ ] `pnpm build` sin errores.
- [ ] 3 cards con nombre, cita, avatar (iniciales) y badge "Early adopter".
- [ ] Comilla decorativa grande visible en amber.
- [ ] Comentario `// TODO` presente en `testimonials.ts`.
- [ ] Cobertura ≥ 90%.

---

## 8. Orden de implementación sugerido

1. Crear `data/testimonials.ts` + tests.
2. Crear `testimonial-card.tsx` + tests.
3. Crear `testimonials-section.tsx` + tests.
4. Actualizar `landing.tsx` + tests.
5. Validar build y cobertura.

---

## 9. Dependencias con otras USs

| US | Relación | Estado |
|---|---|---|
| US-003 Pricing Section | Sección anterior en el flujo | ✅ Completada |
| US-005 Early Access Form | Sección siguiente | 🔴 Pendiente |

---

_Documento generado para guiar la implementación de [US-004](../../docs/features/phase-0/US-004-testimonials-section.md). Actualizar al finalizar la implementación._
