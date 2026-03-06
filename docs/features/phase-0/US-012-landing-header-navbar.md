# US-012 — Landing Header / Navbar

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Layout Global  
**Prioridad:** 🔴 Crítica  
**Estimación:** 2 puntos  

---

## Historia de Usuario

> **Como** visitante que navega la landing de Negroni,  
> **quiero** tener un header fijo con el logo, navegación a las secciones principales y accesos rápidos a login y registro,  
> **para** poder orientarme en la página y acceder a la plataforma en cualquier momento sin tener que hacer scroll.

---

## Contexto

El header es el elemento de navegación persistente presente en **todas las vistas públicas** (landing y páginas legales). Define el primer impacto de la identidad visual de Negroni y es el punto de entrada al funnel de conversión (botón "Registrarse"). También debe adaptarse al scroll: en la parte superior puede ser transparente sobre el hero, y al bajar la página adquiere fondo sólido para mantenerse legible.

---

## Criterios de Aceptación

### Estructura

- [ ] Logo de Negroni en el lado izquierdo — texto "Negroni" con estilos de marca o imagen SVG
- [ ] Navegación central (solo visible en desktop, ≥ 1024px):
  - "Funcionalidades" → scroll suave a la sección Features (US-002) — `#features`
  - "Precios" → scroll suave a la sección Pricing (US-003) — `#pricing`
  - "FAQ" → scroll suave a la sección FAQ (US-007) — `#faq`
- [ ] CTAs en el lado derecho:
  - **"Iniciar sesión"** — link a `/login` — estilo ghost/outline
  - **"Registrarse"** — link a `/register` — estilo sólido (color de acento)
- [ ] Header posicionado como `fixed` en la parte superior, `z-index` alto para superponer al contenido
- [ ] Ancho completo con contenedor interno centrado con ancho máximo (`max-w-7xl`)

### Comportamiento de scroll

- [ ] **Estado inicial** (top de la página): fondo transparente, texto claro (sobre el hero oscuro)
- [ ] **Al hacer scroll** (> 20px desde el top): fondo sólido oscuro con `backdrop-blur` o similar, borde inferior sutil
- [ ] La transición entre ambos estados es suave (`transition-all`)

### Mobile (< 1024px)

- [ ] Los links de navegación central se ocultan
- [ ] Se muestra un botón de menú hamburguesa (ícono ≡) en el lado derecho
- [ ] Al hacer click en hamburguesa, se abre un **drawer/panel** deslizable desde arriba o lateral con:
  - Links de navegación: "Funcionalidades", "Precios", "FAQ"
  - Separador visual
  - Botón "Iniciar sesión" (outline, ancho completo)
  - Botón "Registrarse" (sólido, ancho completo)
- [ ] El drawer se cierra al hacer click en un link, al hacer click fuera, o al presionar Escape
- [ ] El CTA "Registrarse" sigue visible en el header mobile (sin hamburguesa) para no perder conversión

### Páginas de auth (`/login`, `/register`)

- [ ] El header **no se renderiza** en las páginas de login y registro — esas páginas tienen su propio layout centrado (ver US-006)

---

## Diseño y UX

- Logo: tipografía bold en naranja/ámbar (`brand-500`) o logotipo SVG
- Links de navegación: texto medio, hover con color de acento o subrayado
- CTA "Iniciar sesión": estilo outline (borde visible, sin relleno)
- CTA "Registrarse": botón sólido naranja, mismo que el CTA del hero
- Alto del header: ~64px desktop, ~56px mobile
- El header fijo requiere que el primer contenido de la página tenga `padding-top` equivalente para no quedar tapado por el header (esto se maneja desde el `LandingLayout`)

---

## Notas Técnicas

### Estructura de archivos

```
site/src/
├── components/
│   └── shared/
│       ├── navbar.tsx               ← componente principal del header
│       └── mobile-menu.tsx          ← drawer mobile
├── pages/
│   └── landing-page.tsx             ← usa LandingLayout
└── App.tsx                          ← define qué rutas usan LandingLayout vs AuthLayout
```

### Layouts

Definir dos layouts en `App.tsx` (o en archivos separados):

```tsx
// LandingLayout: rutas públicas con Navbar y Footer
// → aplica a: /, /legal/terms, /legal/privacy
function LandingLayout() {
  return (
    <>
      <Navbar />
      <main className="pt-16">   {/* pt-16 compensa el header fixed de 64px */}
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

// AuthLayout: rutas de auth sin Navbar ni Footer
// → aplica a: /login, /register
function AuthLayout() {
  return (
    <main className="min-h-screen">
      <Outlet />
    </main>
  )
}
```

### Hook de scroll

```ts
// src/hooks/use-scroll-position.ts
export function useScrollPosition() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return scrolled
}
```

### Scroll suave a secciones

- Las secciones de la landing tienen `id` en su elemento raíz: `id="features"`, `id="pricing"`, `id="faq"`
- El scroll suave se habilita con CSS: `html { scroll-behavior: smooth }` en `index.css`
- Los links de navegación usan `href="#features"` (anchor puro) — **no** `react-router` `Link` para scroll interno

### IDs de secciones esperados

| Sección | ID | US relacionada |
|---|---|---|
| Features | `#features` | US-002 |
| Pricing | `#pricing` | US-003 |
| FAQ | `#faq` | US-007 |
| Early Access | `#early-access` | US-005 |

---

## Dependencias

- US-001 (Hero) — el header transparente se superpone al hero, requiere que el hero tenga fondo oscuro
- US-002, 003, 007 — deben tener sus `id` de anchor configurados
- US-006 (Auth Pages) — las páginas de auth usan `AuthLayout` sin navbar
- US-008 (Footer) — el footer se define en el mismo `LandingLayout`

---

## Definition of Done

- [ ] Navbar renderiza en desktop con logo, links de navegación y CTAs
- [ ] Comportamiento de scroll: transparente en top, sólido al bajar
- [ ] CTA "Registrarse" redirige a `/register`, "Iniciar sesión" a `/login`
- [ ] Links de navegación hacen scroll suave a las secciones correspondientes
- [ ] Menú hamburguesa funcional en mobile con drawer
- [ ] Drawer se cierra al navegar o presionar Escape
- [ ] Las páginas `/login` y `/register` NO muestran el header
- [ ] `LandingLayout` y `AuthLayout` definidos y aplicados en el router
- [ ] Responsive validado en mobile (375px), tablet (768px) y desktop (1280px+)
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
