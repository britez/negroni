# Fase 0 — Landing & Presencia SaaS

> **Objetivo:** Validar el interés del mercado y capturar leads calificados antes de tener producto funcional.  
> **Público objetivo:** Founders / dueños de estudios de tatuaje en Argentina.  
> **Hito de éxito:** Sitio publicado en producción con formulario de early access funcional, capturando registros reales.

---

## Historias de Usuario

| # | Historia | Prioridad | Puntos | Estado |
|---|---|:---:|:---:|:---:|
| [US-001](./US-001-hero-section.md) | Hero Section | 🔴 Crítica | 3 | ⬜ Pendiente |
| [US-002](./US-002-features-section.md) | Features Section | 🔴 Crítica | 2 | ⬜ Pendiente |
| [US-003](./US-003-pricing-section.md) | Pricing Section | 🔴 Crítica | 3 | ⬜ Pendiente |
| [US-004](./US-004-testimonials-section.md) | Testimonials Section | 🟡 Media | 2 | ⬜ Pendiente |
| [US-005](./US-005-early-access-form.md) | Early Access Form | 🔴 Crítica | 3 | ⬜ Pendiente |
| [US-006](./US-006-auth-pages.md) | Auth Pages: Login & Sign Up | 🔴 Crítica | 5 | ⬜ Pendiente |
| [US-007](./US-007-faq-section.md) | FAQ Section | 🟡 Media | 2 | ⬜ Pendiente |
| [US-008](./US-008-footer.md) | Footer | 🟡 Media | 1 | ⬜ Pendiente |
| [US-009](./US-009-seo-basico.md) | SEO Básico | 🟠 Alta | 2 | ⬜ Pendiente |
| [US-010](./US-010-analytics-integration.md) | Analytics Integration | 🟠 Alta | 1 | ⬜ Pendiente |
| [US-011](./US-011-deploy-domain.md) | Deploy & Dominio en Producción | 🟠 Alta | 2 | ⬜ Pendiente |

**Total estimado: 26 puntos**

---

## Orden de implementación sugerido

```
Sprint 1 (fundaciones)
  └── US-008 Footer (base de navegación y legales)
  └── US-001 Hero Section
  └── US-002 Features Section
  └── US-003 Pricing Section

Sprint 2 (conversión)
  └── US-005 Early Access Form  ← objetivo principal de conversión
  └── US-004 Testimonials Section
  └── US-007 FAQ Section
  └── US-006 Auth Pages

Sprint 3 (lanzamiento)
  └── US-009 SEO Básico
  └── US-010 Analytics Integration
  └── US-011 Deploy & Dominio  ← go-live 🚀
```

---

## Dependencias entre historias

```
US-001 ──────────────────────────────────────────► US-005
US-003 ──────────────────────────────────────────► US-005
US-008 ──────────────────────────────────────────► US-006 (términos/privacidad)
US-009 ──────────────────────────────────────────► US-011 (dominio canónico)
US-010 ──────────────────────────────────────────► US-011 (dominio de Plausible)
US-001..010 ─────────────────────────────────────► US-011 (go-live requiere todo listo)
```

---

## Criterio de salida de Fase 0

La Fase 0 se considera **completada** cuando:

1. ✅ La landing está publicada en `https://negroni.app`
2. ✅ El formulario de early access está recibiendo registros reales
3. ✅ Al menos **10 estudios** se han registrado para early access
4. ✅ Lighthouse SEO score ≥ 90 en producción
5. ✅ Sin errores críticos de consola en producción

---

*Última actualización: Fase 0 — Negroni v0.1*
