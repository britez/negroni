# US-004 — Testimonials Section

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🟡 Media  
**Estimación:** 2 puntos  
**Estado:** ✅ Implementada — commit `feat(site): add TestimonialsSection` (rama `main`)

---

## Historia de Usuario

> **Como** visitante que todavía no confía en Negroni,  
> **quiero** ver opiniones de otros dueños de estudios que ya usan la plataforma,  
> **para** validar socialmente que el producto es real y confiable antes de registrarme.

---

## Contexto

El social proof reduce la fricción de conversión. En esta fase 0 el producto no tiene usuarios reales, por lo que los testimonios serán **datos placeholder/mockeados** con nombres y estudios ficticios pero verosímiles dentro del universo de la industria del tatuaje en Argentina. Se reemplazarán por testimonios reales en cuanto haya primeros usuarios.

---

## Criterios de Aceptación

- [x] Título de sección: **"Lo que dicen los estudios que ya usan Negroni"**
- [x] Al menos **3 testimonios** visibles simultáneamente en desktop, 1 a la vez en mobile
- [x] Cada testimonio tiene:
  - Avatar del artista/founder (imagen placeholder o iniciales con color de fondo)
  - Nombre completo (ej: "Valentina Torres")
  - Rol y nombre del estudio (ej: "Founder · Black Mamba Tattoo Studio, CABA")
  - Cita textual entre comillas (2-4 líneas)
- [x] Testimonios placeholder sugeridos:
  1. Valentina Torres — "Antes manejaba todo por WhatsApp. Ahora el estudio funciona solo mientras yo tatúo."
  2. Rodrigo Cáceres — "El módulo de clientes me cambió la vida. Sé exactamente qué le hice a cada persona."
  3. Laura Méndez — "Mis artistas se incorporaron en minutos. La invitación por email es simplísima."
- [x] Nota interna visible solo en código (comentario): `// TODO: reemplazar con testimonios reales en Fase 1`
- [x] Diseño tipo cards con layout horizontal en desktop
- [x] Placeholder: badge o etiqueta discreta "Early adopter" en cada card

---

## Diseño y UX

- Fondo de sección ligeramente diferenciado (tono neutro oscuro)
- Las comillas tipográficas deben ser visualmente grandes y en color de acento
- Avatares circulares de 48-64px
- Cards sin borde fuerte — sombra sutil o fondo diferenciado

---

## Notas Técnicas

- Componente: `site/src/features/landing/testimonials-section.tsx`
- Datos en `site/src/features/landing/data/testimonials.ts`
- Estructura del objeto testimonio:
  ```ts
  interface Testimonial {
    name: string
    role: string
    studio: string
    city: string
    quote: string
    avatarInitials: string   // fallback si no hay imagen
    avatarColor: string      // color de fondo del avatar (Tailwind class)
  }
  ```
- En mobile: mostrar las 3 cards en scroll horizontal o apiladas verticalmente

---

## Dependencias

- Ninguna dependencia bloqueante

---

## Definition of Done

- [x] 3 testimonios placeholder renderizados con todos los campos
- [x] Comentario `// TODO` en los datos para recordar reemplazar en Fase 1
- [x] Responsive validado en mobile (375px) y desktop (1280px+)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado

---

## Notas de implementación

- Datos en `src/features/landing/data/testimonials.ts` con interfaz `Testimonial { id, name, role, studio, city, quote, avatarInitials, avatarColor }`.
- `TestimonialCard` usa `<figure>` + `<blockquote>` con comilla decorativa `"` en `text-amber-500/60`.
- Layout grid `grid-cols-1 lg:grid-cols-3` (3 cards apiladas en mobile, en fila en desktop).
- Tests unitarios: 57 tests (data + card + section), 100% de cobertura.
