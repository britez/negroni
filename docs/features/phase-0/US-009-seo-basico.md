# US-009 — SEO Básico ✅

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Infraestructura SEO  
**Prioridad:** 🟠 Alta  
**Estimación:** 2 puntos  
**Estado:** ✅ Implementado

---

## Historia de Usuario

> **Como** equipo de producto,  
> **quiero** que el sitio de Negroni esté correctamente configurado para motores de búsqueda y redes sociales,  
> **para** que el sitio aparezca en resultados relevantes y se vea bien cuando alguien comparte el link.

---

## Contexto

El SEO básico es trabajo de infraestructura que debe hacerse antes del lanzamiento, no después. El objetivo en Fase 0 no es rankear orgánicamente (requiere tiempo y contenido), sino asegurar que:
1. Google pueda indexar correctamente el sitio
2. Los links compartidos en WhatsApp, Instagram y Twitter/X se vean bien con preview de imagen (Open Graph)
3. Los fundamentos técnicos estén bien establecidos

---

## Criterios de Aceptación

### Meta tags

- [x] `<title>` en `index.html`: **"Negroni — ERP para estudios de tatuaje"**
- [x] `<meta name="description">`: "Gestioná tu estudio de tattoo desde un solo lugar. Agenda, clientes, pagos y portfolio para estudios de tatuaje en Argentina."
- [x] `<meta name="viewport">`: `width=device-width, initial-scale=1`
- [x] `<html lang="es">` configurado

### Open Graph (para compartir en redes)

- [x] `og:title`: "Negroni — Gestión integral para tu estudio de tatuaje"
- [x] `og:description`: misma descripción que el meta description
- [x] `og:image`: imagen de preview 1200×630px en `/public/og-image.png` (SVG placeholder en `og-image.svg`, PNG pendiente de design)
- [x] `og:url`: URL del sitio en producción (hardcoded `https://negroni.app`)
- [x] `og:type`: "website"
- [x] `og:site_name`: "Negroni"

### Twitter Card

- [x] `twitter:card`: "summary_large_image"
- [x] `twitter:title`, `twitter:description`, `twitter:image` — mismos valores que OG

### Favicon

- [x] Favicon SVG en `public/favicon.svg` (icono cocktail Negroni sobre fondo oscuro)
- [x] `<link rel="icon">` apuntando al favicon en `index.html`
- [ ] Apple touch icon 180×180px: `public/apple-touch-icon.png` (PNG pendiente de design)

### Archivos de crawling

- [x] `public/robots.txt` con contenido:
  ```
  User-agent: *
  Allow: /
  Sitemap: https://negroni.app/sitemap.xml
  ```
- [x] `public/sitemap.xml` con las rutas principales:
  - `/` (landing)
  - `/login`
  - `/register`
  - `/legal/terms`
  - `/legal/privacy`

### URL Canónica

- [x] `<link rel="canonical">` en `index.html` apuntando a la URL de producción

---

## Notas Técnicas

- En Vite, los meta tags estáticos van directamente en `site/index.html`
- La URL de producción puede venir de una variable de entorno en tiempo de build o configurarse como constante
- Para meta tags dinámicos por ruta en el futuro (Fase 1+): usar `react-helmet-async`
- La imagen OG (`og-image.png`) debe crearse con herramienta de diseño (Figma, Canva) — puede ser un placeholder con el logo de Negroni y el tagline sobre fondo oscuro
- El sitemap.xml es estático para Fase 0 — en producción con contenido dinámico se generaría automáticamente

---

## Checklist de validación

Herramientas para verificar el SEO básico antes del PR:

- [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) — Open Graph
- [Twitter Card Validator](https://cards-dev.twitter.com/validator) — Twitter Cards
- [Google Rich Results Test](https://search.google.com/test/rich-results) — Structured data
- [Lighthouse](https://developer.chrome.com/docs/lighthouse) en Chrome DevTools — SEO score (objetivo: ≥ 90)

---

## Dependencias

- US-011 (Deploy & Domain) — la URL canónica y OG url requieren el dominio de producción definido

---

## Definition of Done

- [x] `<title>` y `<meta description>` configurados en `index.html`
- [x] Open Graph tags completos
- [x] Twitter Card tags completos
- [x] Favicon visible en pestaña del navegador
- [x] `robots.txt` y `sitemap.xml` accesibles en `/robots.txt` y `/sitemap.xml`
- [ ] Lighthouse SEO score ≥ 90 (validar post-deploy)
- [ ] Link preview de WhatsApp/Telegram muestra imagen y título correctamente (validar con og-image.png definitivo)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado
