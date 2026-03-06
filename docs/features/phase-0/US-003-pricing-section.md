# US-003 — Pricing Section

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  
**Estado:** ✅ Implementada — commit `feat(site): add PricingSection` (rama `main`)

---

## Historia de Usuario

> **Como** visitante evaluando si registrarme,  
> **quiero** ver los planes y precios disponibles con sus diferencias claras,  
> **para** tomar la decisión de empezar gratis o elegir el plan que más se adapta a mi estudio.

---

## Contexto

La sección de precios es decisiva para la conversión. Negroni tiene un modelo freemium, por lo que el objetivo es que el visitante se registre en el plan Free con la menor fricción posible, mientras percibe el valor del upgrade a Pro o Studio. Los precios están en ARS (mercado objetivo inicial: Argentina).

---

## Criterios de Aceptación

- [x] Título de sección: **"Planes para cada estudio"**
- [x] Subtítulo: "Empezá gratis. Escalá cuando lo necesites."
- [x] 4 planes presentados en cards:

  | Plan | Precio | Artistas | Storage | Funciones clave |
  |---|---|---|---|---|
  | **Free** | $0 /mes | 1 artista | 500 MB | Agenda + CRM básico |
  | **Pro** | $12.000 /mes | Hasta 5 | 5 GB | + Portfolio + Inventario + Reportes |
  | **Studio** | $25.000 /mes | Hasta 15 | 20 GB | + Notificaciones + API access |
  | **Enterprise** | A convenir | Ilimitados | Ilimitado | + Soporte dedicado + Onboarding |

- [x] El plan **Pro** está visualmente destacado como "Más popular" (badge o borde especial)
- [x] Cada card tiene: nombre del plan, precio, lista de features incluidas (con ✅/❌), y botón CTA
  - Free: CTA **"Comenzar gratis"** → redirige a formulario de early access (US-005)
  - Pro / Studio: CTA **"Elegir plan"** → redirige al formulario de early access (US-005) indicando el plan seleccionado
  - Enterprise: CTA **"Contactar ventas"** → abre email o formulario de contacto
- [x] Precio en formato ARS con separador de miles: "$12.000"
- [x] Texto aclaratorio debajo de la tabla: "Precios en pesos argentinos. Sin tarjeta de crédito para el plan Free."
- [x] Responsive: 1 columna en mobile, 2 en tablet, 4 en desktop

---

## Diseño y UX

- Card del plan Pro con fondo diferente (color de acento suave) y badge "Más popular"
- Jerarquía visual: Free (outline) → Pro (sólido/destacado) → Studio → Enterprise
- El precio debe ser el elemento más visible de cada card
- Las features de cada plan se listan con íconos de check (✅) o guión para las no incluidas

---

## Notas Técnicas

- Componente: `site/src/features/landing/pricing-section.tsx`
- Los datos de planes como array de objetos en `site/src/features/landing/data/plans.ts`
- Estructura del objeto plan:
  ```ts
  interface Plan {
    name: string
    price: string           // "$0", "$12.000", etc.
    priceNote?: string      // "/ mes"
    artists: string
    storage: string
    features: string[]
    isFeatured?: boolean    // true para Pro
    ctaLabel: string
    ctaHref: string
  }
  ```
- El CTA de planes pagos puede pasar un query param `?plan=pro` al formulario de early access para pre-seleccionar

---

## Dependencias

- US-005 (Early Access Form) — todos los CTAs de planes apuntan a ese formulario

---

## Definition of Done

- [x] Los 4 planes renderizados con precio, features y CTA
- [x] Plan Pro destacado visualmente
- [x] Responsive validado en mobile (375px), tablet (768px) y desktop (1280px+)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado

---

## Notas de implementación

- Datos en `src/features/landing/data/plans.ts` como array `PLANS` con interfaz `Plan`.
- `PricingCard` renderiza el badge "Más popular" y aplica borde `border-amber-500` cuando `isFeatured: true`.
- CTAs: Free → `#early-access`, Pro → `#early-access?plan=pro`, Studio → `#early-access?plan=studio`, Enterprise → `mailto:ventas@negroni.app`.
- Tests unitarios: 79 tests (data + card + section), 100% de cobertura.
