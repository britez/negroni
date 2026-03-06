# US-010 — Analytics Integration

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Infraestructura  
**Prioridad:** 🟠 Alta  
**Estimación:** 1 punto  

---

## Historia de Usuario

> **Como** equipo de producto,  
> **quiero** tener visibilidad del tráfico y las interacciones en la landing page desde el primer día,  
> **para** tomar decisiones basadas en datos reales sobre qué funciona y qué no en nuestra estrategia de adquisición.

---

## Contexto

Sin datos, estamos tomando decisiones a ciegas. La integración de analytics desde el lanzamiento de la landing (Fase 0) nos permite saber: cuánta gente visita el sitio, desde dónde vienen, qué secciones ven, y — lo más importante — cuántos hacen click en los CTAs de registro.

**Herramienta elegida: Plausible Analytics**

Razones:
- Privacy-first: no requiere banner de cookies (cumple GDPR/CCPA por defecto)
- Lightweight (~1KB vs ~45KB de GA4)
- Dashboard simple y legible sin necesidad de configuración compleja
- Precio razonable para una startup en fase inicial

---

## Criterios de Aceptación

### Configuración base

- [ ] Script de Plausible cargado en `index.html` de forma no bloqueante (`defer`)
- [ ] El script solo se carga si `VITE_PLAUSIBLE_DOMAIN` está configurado (no en desarrollo local por defecto)
- [ ] Pageviews trackean automáticamente con Plausible (sin configuración adicional)
- [ ] El script NO se carga en modo desarrollo (`import.meta.env.DEV === true`) para evitar contaminar métricas

### Eventos personalizados (custom events)

- [ ] **`CTA: early-access-hero`** — click en el botón "Comenzar gratis" del hero (US-001)
- [ ] **`CTA: early-access-pricing`** — click en cualquier CTA de la sección de precios (US-003)
- [ ] **`Form: early-access-submit`** — submit exitoso del formulario de early access (US-005)
- [ ] **`CTA: login`** — click en el link de "Iniciar sesión" del navbar o hero
- [ ] Los eventos se disparan usando la función global `plausible('nombre-evento')`

### Wrapper utilitario

- [ ] Crear función helper para disparar eventos de forma segura (sin errores si Plausible no cargó):
  ```ts
  // site/src/utils/analytics.ts
  export function trackEvent(event: string, props?: Record<string, string>) {
    if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
      window.plausible(event, { props })
    }
  }
  ```

---

## Variables de Entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_PLAUSIBLE_DOMAIN` | Dominio registrado en Plausible | `negroni.app` |

- Agregar a `.env.example`:
  ```
  # Analytics (Plausible)
  VITE_PLAUSIBLE_DOMAIN=
  ```

---

## Notas Técnicas

- Script de Plausible se inyecta en `site/index.html`:
  ```html
  <!-- Solo en producción (manejar desde build o condición en index.html) -->
  <script defer data-domain="negroni.app" src="https://plausible.io/js/script.js"></script>
  ```
- Para inyectarlo condicionalmente según entorno, se puede usar el plugin de Vite `vite-plugin-html` o manejar desde el componente raíz con `useEffect`
- Tipado del objeto global `plausible` para evitar errores de TypeScript:
  ```ts
  // site/src/types/globals.d.ts
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void
  }
  ```
- En el futuro: si se migra a GA4, la función `trackEvent` en `analytics.ts` abstrae el cambio

---

## Alternativa: GA4

Si se decide usar Google Analytics 4 en lugar de Plausible:
- Requiere banner de cookies para cumplir GDPR
- Instalar `gtag.js` con el mismo enfoque condicional
- `VITE_GA_MEASUREMENT_ID` como variable de entorno

---

## Dependencias

- US-011 (Deploy & Domain) — el dominio de producción debe estar definido para registrarlo en Plausible
- US-001 (Hero), US-003 (Pricing), US-005 (Early Access Form) — deben incorporar las llamadas a `trackEvent`

---

## Definition of Done

- [ ] Script de Plausible no se carga en desarrollo local
- [ ] Script de Plausible se carga en producción cuando `VITE_PLAUSIBLE_DOMAIN` está configurado
- [ ] Función `trackEvent` implementada en `site/src/utils/analytics.ts`
- [ ] Tipado de `window.plausible` en `globals.d.ts`
- [ ] Al menos 3 eventos custom implementados (hero CTA, pricing CTA, form submit)
- [ ] Variable de entorno documentada en `.env.example`
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
