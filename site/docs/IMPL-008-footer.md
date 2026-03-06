# IMPL-008 — Footer

## Resumen

Implementación del footer global de la landing, integrado en `LandingLayout` para que aparezca en todas las rutas públicas (`/`, `/legal/terms`, `/legal/privacy`). Incluye:

- Logo + tagline de Negroni
- Links legales (Términos, Privacidad, Contacto)
- Iconos SVG inline de redes sociales (Instagram, Twitter/X, LinkedIn)
- Copyright dinámico
- Layout responsive: 1 columna en mobile → 3 columnas en desktop
- Páginas placeholder `/legal/terms` y `/legal/privacy` con aviso de revisión legal

---

## Estructura de archivos

```
site/src/
├── utils/
│   └── social-links.ts            ← constante SOCIAL_LINKS (URLs RRSS)
├── components/shared/
│   ├── footer.tsx                 ← componente Footer
│   └── footer.test.tsx            ← 13 tests
├── pages/
│   ├── terms-page.tsx             ← /legal/terms placeholder
│   ├── terms-page.test.tsx        ← 6 tests
│   ├── privacy-page.tsx           ← /legal/privacy placeholder
│   └── privacy-page.test.tsx      ← 6 tests
└── App.tsx                        ← Footer en LandingLayout + rutas legales
```

---

## `SOCIAL_LINKS` util

```ts
// src/utils/social-links.ts
export const SOCIAL_LINKS = {
  instagram: 'https://instagram.com/negroniapp',
  twitter:   'https://twitter.com/negroniapp',
  linkedin:  'https://linkedin.com/company/negroni',
} as const
```

Centraliza las URLs de redes sociales. `as const` garantiza tipos literales — cualquier cambio de URL se propaga al Footer sin tocar el componente.

---

## Componente `Footer`

### Estructura interna

```tsx
<footer aria-label="Footer">
  {/* Separador superior */}
  <div className="border-t border-zinc-800" />

  {/* Grid 3 columnas */}
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

    {/* Col 1: Logo + tagline */}
    <div>
      <span>Negroni</span>
      <p>ERP para estudios de tatuaje</p>
    </div>

    {/* Col 2: Links legales */}
    <nav aria-label="Legal">
      {LEGAL_LINKS.map(link => <Link to={link.href}>{link.label}</Link>)}
      <a href="mailto:hola@negroni.app">Contacto</a>
    </nav>

    {/* Col 3: Redes sociales */}
    <div aria-label="Redes sociales">
      {/* SVG inline para Instagram, Twitter, LinkedIn */}
    </div>

  </div>

  {/* Copyright */}
  <p>© 2026 Negroni. Todos los derechos reservados.</p>
</footer>
```

### Decisiones de diseño

| Decisión | Razón |
|---|---|
| SVG inline en lugar de librería de iconos | Sin dependencias extra; iconos tipicos 24×24px con `aria-hidden="true"` |
| `Link` para rutas internas, `<a>` para mailto/externas | react-router-dom para SPA navigation; `<a>` para protocolo distinto |
| `LEGAL_LINKS` array interno | Simple, no justifica fichero externo a esta escala |
| `border-t border-zinc-800` | Separa visualmente footer del contenido, coherente con los tokens de diseño |

### Tokens de diseño usados

- `bg-zinc-900` — fondo del footer (superficie elevada)
- `border-zinc-800` — separadores
- `text-zinc-400` — texto secundario
- `text-amber-500` / `hover:text-amber-500` — acento en logo y hovers
- `text-zinc-300 hover:text-white` — links de navegación

---

## Páginas legales

### Patrón compartido por `TermsPage` y `PrivacyPage`

```tsx
export function TermsPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Banner de revisión legal */}
      <div role="note" className="bg-amber-500/10 border border-amber-500/30 ...">
        ⚠️ Documento en revisión legal. Contenido placeholder.
      </div>

      <article>
        <h1>Términos y Condiciones</h1>
        {/* 5 secciones: Introducción, Uso del servicio, Cuentas,
            Propiedad intelectual, Limitación de responsabilidad */}
        <Link to="/">← Volver al inicio</Link>
      </article>
    </div>
  )
}
```

- `role="note"` en el banner de aviso — semánticamente correcto para notas editoriales
- Las páginas heredan Navbar y Footer del `LandingLayout` — no necesitan incluirlos
- 5 secciones cada una con contenido en español, a reemplazar con contenido legal real antes del lanzamiento

---

## Integración en `App.tsx`

```tsx
function LandingLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />    // ← añadido
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <LandingLayout />,
    children: [
      { path: '/',              element: <LandingPage /> },
      { path: '/legal/terms',   element: <TermsPage /> },    // ← nuevo
      { path: '/legal/privacy', element: <PrivacyPage /> },  // ← nuevo
    ],
  },
  // AuthLayout sin cambios...
])
```

Las rutas legales están dentro de `LandingLayout`, por lo que tienen Navbar y Footer automáticamente. Las rutas de auth (`/login`, `/register`) siguen en `AuthLayout` sin footer.

---

## Tests

| Fichero | Tests | Cobertura |
|---|---|---|
| `footer.test.tsx` | 13 | Logo, tagline, links legales, mailto, redes sociales (href/target/rel), copyright, estructura semántica |
| `terms-page.test.tsx` | 6 | Heading, banner `role="note"`, secciones, link email, link `/` |
| `privacy-page.test.tsx` | 6 | Idem para privacidad |

**Total acumulado tras US-008:** 436 tests pasando.

---

## DoD técnico ✅

- [x] `Footer` renderiza logo, tagline, links legales, redes sociales y copyright
- [x] `/legal/terms` y `/legal/privacy` accesibles y con Navbar+Footer
- [x] Links internos usan `<Link>`, links externos usan `<a target="_blank" rel="noopener noreferrer">`
- [x] Layout responsive: 1 columna mobile → 3 columnas desktop (`md:grid-cols-3`)
- [x] Sin errores TypeScript ni ESLint
- [x] 436 tests pasando (0 failing)
- [x] 4 commits atómicos realizados

---

## Commits

```
feat(site): add SOCIAL_LINKS util constant (US-008)
feat(site): add Footer component with logo, legal links, social icons (US-008)
feat(site): add TermsPage and PrivacyPage placeholders (US-008)
feat(site): add Footer to LandingLayout, register legal routes in router (US-008)
```
