# US-011 — Deploy & Dominio en Producción

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Infraestructura / DevOps  
**Prioridad:** 🟠 Alta  
**Estimación:** 2 puntos  

---

## Historia de Usuario

> **Como** equipo de producto,  
> **quiero** tener la landing page de Negroni publicada en un dominio propio con HTTPS y despliegue automático,  
> **para** poder compartirla con early adopters y comenzar a validar el mercado.

---

## Contexto

Sin un sitio publicado, nada de lo anterior existe para el mundo real. El deploy es el hito que convierte todo el trabajo de Fase 0 en algo tangible. Elegimos **Vercel** como plataforma de deploy por su integración nativa con proyectos Vite/React, deploy automático desde GitHub, y preview deployments gratuitos para cada PR.

---

## Criterios de Aceptación

### Plataforma de Deploy

- [ ] Proyecto `site/` conectado a Vercel (o Netlify como alternativa)
- [ ] Branch `main` → deploy a **producción** automáticamente en cada push
- [ ] Branch `develop` y PRs → **preview deployments** automáticos con URL única
- [ ] Build command configurado: `pnpm build`
- [ ] Output directory: `dist`
- [ ] Root directory del proyecto en Vercel: `site/`
- [ ] Node.js version: 20.x

### Dominio

- [ ] Dominio de producción configurado: `negroni.app` (o `negroni.com.ar` como alternativa regional)
- [ ] HTTPS habilitado con certificado SSL automático (Vercel lo provee)
- [ ] `www.negroni.app` redirige a `negroni.app` (redirect 301)
- [ ] Dominio configurado en los registros DNS del proveedor

### Variables de Entorno en Producción

Configurar en el panel de Vercel (Settings → Environment Variables):

| Variable | Entorno | Descripción |
|---|---|---|
| `VITE_API_URL` | Production, Preview | URL del backend API |
| `VITE_EARLY_ACCESS_FORM_URL` | Production | URL del servicio de formulario (Formspree/Resend) |
| `VITE_PLAUSIBLE_DOMAIN` | Production | Dominio en Plausible Analytics |

### CI/CD básico

- [ ] En cada PR, Vercel corre automáticamente: lint + build como checks requeridos
- [ ] Un PR no puede mergearse a `main` si el build falla
- [ ] El preview URL del deploy se comenta automáticamente en el PR

---

## Configuración de Vercel (`vercel.json`)

Crear `site/vercel.json` para manejar el routing de SPA (React Router):

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

---

## Checklist Pre-Launch

Antes de hacer el deploy a producción y compartir el link:

- [ ] US-001 Hero Section — ✅ implementado
- [ ] US-002 Features Section — ✅ implementado
- [ ] US-003 Pricing Section — ✅ implementado
- [ ] US-004 Testimonials Section — ✅ implementado
- [ ] US-005 Early Access Form — ✅ implementado y funcional
- [ ] US-006 Auth Pages — ✅ implementado (aunque sea placeholder)
- [ ] US-007 FAQ Section — ✅ implementado
- [ ] US-008 Footer + páginas legales — ✅ implementado
- [ ] US-009 SEO básico — ✅ meta tags, OG, favicon configurados
- [ ] US-010 Analytics — ✅ script de Plausible configurado
- [ ] Lighthouse score en producción: Performance ≥ 85, SEO ≥ 90, Accessibility ≥ 80
- [ ] Sin errores de consola en producción
- [ ] Formulario de early access funcional y recibiendo datos reales

---

## Notas Técnicas

- Vercel detecta automáticamente proyectos Vite. La configuración en `vercel.json` es suficiente.
- El archivo `vercel.json` va en la raíz del subdirectorio `site/` (no en la raíz del monorepo), ya que el root directory en Vercel está configurado a `site/`
- Para el monorepo, en Vercel configurar **Root Directory: `site`**
- Variables de entorno de tipo `VITE_*` deben ser configuradas en Vercel para que Vite las exponga al cliente en build time

---

## Dependencias

- Todos los US-001 al US-010 — deben estar completos antes del go-live en producción
- Dominio registrado (GoDaddy, Namecheap, NIC.ar o similar)
- Cuenta de Vercel creada y conectada al repositorio de GitHub

---

## Definition of Done

- [ ] Sitio accesible en `https://negroni.app` (o dominio equivalente)
- [ ] HTTPS funcionando sin warnings
- [ ] `www.` redirige al dominio principal
- [ ] Preview deployments funcionando en PRs
- [ ] Variables de entorno de producción configuradas en Vercel
- [ ] Lighthouse Performance ≥ 85, SEO ≥ 90
- [ ] Formulario de early access recibiendo registros reales
- [ ] PR aprobado con deploy de producción validado
