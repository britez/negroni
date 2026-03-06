# US-001 — Hero Section

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  
**Estado:** ✅ Implementada — commit `feat(site): add HeroSection` (rama `main`)

---

## Historia de Usuario

> **Como** visitante (potencial founder de estudio de tatuaje),  
> **quiero** ver una propuesta de valor clara y directa al ingresar al sitio,  
> **para** entender en segundos qué es Negroni y por qué me conviene usarlo.

---

## Contexto

El hero es el primer impacto visual del producto. Debe comunicar el valor central en menos de 5 segundos. El usuario objetivo es el dueño de un estudio de tatuaje que hoy gestiona su negocio con agendas físicas, WhatsApp y hojas de cálculo.

---

## Criterios de Aceptación

- [x] Headline principal visible above the fold: **"Gestiona tu estudio de tattoo desde un solo lugar"**
- [x] Subheadline descriptivo: máximo 2 líneas, explica el beneficio principal (ej: "Agenda, clientes, pagos y portfolio — todo en una sola plataforma diseñada para estudios de tatuaje")
- [x] CTA primario: **"Comenzar gratis"** → hace scroll o redirige al formulario de early access (US-005)
- [x] CTA secundario: **"Ver planes"** → hace scroll a la sección de precios (US-003)
- [x] Visual de hero: mock del dashboard de Negroni o ilustración representativa del producto
- [x] Diseño responsive (mobile-first): correcto en 375px, 768px y 1280px+
- [x] Todo el contenido visible sin scroll en desktop (above the fold)
- [ ] Imagen/visual optimizada (WebP, lazy loading si aplica) — _N/A: el visual es un componente JSX, no una imagen_

---

## Diseño y UX

- Fondo oscuro con acento en color naranja/ámbar (identidad visual de Negroni)
- El visual del hero debe transmitir profesionalismo y modernidad
- Los dos CTAs deben tener jerarquía visual clara (primario sólido, secundario outline/ghost)
- Fuente grande y bold para el headline (mínimo 48px desktop, 32px mobile)

---

## Notas Técnicas

- Componente: `site/src/features/landing/hero-section.tsx`
- El visual puede ser una imagen estática en `/public/` o un componente SVG
- Los botones usan los componentes `Button` de `site/src/components/ui/`
- No usar imágenes externas — assets locales o placeholder de colores hasta tener diseño final
- El scroll suave a secciones usa `id` anchors en HTML

---

## Dependencias

- US-003 (Pricing Section) — el CTA "Ver planes" requiere que esa sección exista
- US-005 (Early Access Form) — el CTA "Comenzar gratis" apunta a ese formulario

---

## Definition of Done

- [x] El componente renderiza correctamente en Chrome, Firefox y Safari
- [x] Responsive validado en mobile (375px) y desktop (1280px+)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado con review de diseño

---

## Notas de implementación

- `HeroVisual` implementado como componente JSX (dashboard mock), no imagen estática.
- El visual incluye el emoji 🍸 en la barra de título del mock (`negroni.app — dashboard`).
- Scroll suave implementado vía `scrollIntoView({ behavior: 'smooth' })` en los handlers de los botones.
- Tests unitarios: 51 tests, 100% de cobertura (`hero-section.test.tsx`, `hero-visual.test.tsx`).
- Archivos: `src/features/landing/hero-section.tsx`, `src/features/landing/hero-visual.tsx`, `src/components/ui/button.tsx`.
