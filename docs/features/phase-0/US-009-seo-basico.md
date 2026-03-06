# US-009 — SEO Básico

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Infraestructura SEO  
**Prioridad:** 🟠 Alta  
**Estimación:** 2 puntos  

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

- [ ] `<title>` en `index.html`: **"Negroni — ERP para estudios de tatuaje"**
- [ ] `<meta name="description">`: "Gestioná tu estudio de tattoo desde un solo lugar. Agenda, clientes, pagos y portfolio para estudios de tatuaje en Argentina."
- [ ] `<meta name="viewport">`: `width=device-width, initial-scale=1`
- [ ] `<html lang="es">` configurado

### Open Graph (para compartir en redes)

- [ ] `og:title`: "Negroni — Gestión integral para tu estudio de tatuaje"
- [ ] `og:description`: misma descripción que el meta description
- [ ] `og:image`: imagen de preview 1200×630px en `/public/og-image.png`
- [ ] `og:url`: URL del sitio en producción (variable de entorno o configuración en build)
- [ ] `og:type`: "website"
- [ ] `og:site_name`: "Negroni"

### Twitter Card

- [ ] `twitter:card`: "summary_large_image"
- [ ] `twitter:title`, `twitter:description`, `twitter:image` — mismos valores que OG

### Favicon

- [ ] Favicon SVG o PNG en `public/favicon.ico` (o `favicon.svg`)
- [ ] `<link rel="icon">` apuntando al favicon en `index.html`
- [ ] Apple touch icon 180×180px: `public/apple-touch-icon.png`

### Archivos de crawling

- [ ] `public/robots.txt` con contenido:
  ```
  User-agent: *
  Allow: /
  Sitemap: https://negroni.app/sitemap.xml
  ```
- [ ] `public/sitemap.xml` con las rutas principales:
  - `/` (landing)
  - `/login`
  - `/register`
  - `/legal/terms`
  - `/legal/privacy`

### URL Canónica

- [ ] `<link rel="canonical">` en `index.html` apuntando a la URL de producción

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

- [ ] `<title>` y `<meta description>` configurados en `index.html`
- [ ] Open Graph tags completos
- [ ] Twitter Card tags completos
- [ ] Favicon visible en pestaña del navegador
- [ ] `robots.txt` y `sitemap.xml` accesibles en `/robots.txt` y `/sitemap.xml`
- [ ] Lighthouse SEO score ≥ 90
- [ ] Link preview de WhatsApp/Telegram muestra imagen y título correctamente
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
