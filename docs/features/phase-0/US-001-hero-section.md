# US-001 — Hero Section

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  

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

- [ ] Headline principal visible above the fold: **"Gestiona tu estudio de tattoo desde un solo lugar"**
- [ ] Subheadline descriptivo: máximo 2 líneas, explica el beneficio principal (ej: "Agenda, clientes, pagos y portfolio — todo en una sola plataforma diseñada para estudios de tatuaje")
- [ ] CTA primario: **"Comenzar gratis"** → hace scroll o redirige al formulario de early access (US-005)
- [ ] CTA secundario: **"Ver planes"** → hace scroll a la sección de precios (US-003)
- [ ] Visual de hero: mock del dashboard de Negroni o ilustración representativa del producto
- [ ] Diseño responsive (mobile-first): correcto en 375px, 768px y 1280px+
- [ ] Todo el contenido visible sin scroll en desktop (above the fold)
- [ ] Imagen/visual optimizada (WebP, lazy loading si aplica)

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

- [ ] El componente renderiza correctamente en Chrome, Firefox y Safari
- [ ] Responsive validado en mobile (375px) y desktop (1280px+)
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado con review de diseño
