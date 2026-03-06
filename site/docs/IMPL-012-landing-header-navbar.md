# IMPL-012 — Análisis de Implementación: Landing Header / Navbar

**Referencia US:** [US-012 — Landing Header / Navbar](../../docs/features/phase-0/US-012-landing-header-navbar.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Layout Global  
**Prioridad:** 🔴 Crítica  
**Estimación:** 2 puntos  
**Fecha de análisis:** 2026-03-06  

---

## 1. Resumen de la User Story

Header fijo con logo, navegación a secciones de la landing y accesos rápidos a `/login` y `/register`. Presente en todas las rutas públicas; **ausente** en las rutas de auth (`/login`, `/register`). Al hacer scroll cambia de estado visual.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| Logo | Texto "negroni" en amber, con emoji 🍸, link a `/` |
| Nav desktop | Links anchor a `#features`, `#pricing`, `#faq` |
| CTAs desktop | "Iniciar sesión" → `/login` (outline), "Registrarse" → `/register` (sólido) |
| Scroll behavior | Fondo semitransparente inicial → fondo sólido con borde al scrollear |
| Mobile | Botón "Registrarse" visible + hamburguesa que abre un drawer |
| Drawer mobile | Nav + separador + CTAs full-width, cierra con Escape/click fuera/click link |
| Layouts | `LandingLayout` (con Navbar) y `AuthLayout` (sin Navbar) en `App.tsx` |

---

## 2. Estructura de archivos creados

```
site/src/
├── hooks/
│   ├── use-scroll-position.ts         ← detecta si el usuario scrolleó > 20px
│   └── use-scroll-position.test.ts    ← 6 tests
├── components/
│   └── shared/
│       ├── mobile-menu.tsx            ← drawer mobile (dialog)
│       ├── mobile-menu.test.tsx       ← 11 tests
│       ├── navbar.tsx                 ← header principal
│       └── navbar.test.tsx            ← 13 tests
└── App.tsx                            ← refactorizado con LandingLayout / AuthLayout
```

> `pages/landing.tsx` recibió `pt-16` en `<main>` para compensar el header fixed de 64px.

---

## 3. Hook `useScrollPosition` — `src/hooks/use-scroll-position.ts`

Escucha el evento `scroll` con `{ passive: true }` para no bloquear el hilo principal. Devuelve un booleano: `true` cuando `window.scrollY > 20`.

```ts
export function useScrollPosition(): boolean
```

### Comportamiento

| `scrollY` | Retorno |
|---|---|
| 0 | `false` |
| 1–20 | `false` |
| 21+ | `true` |

El listener se limpia en el `useEffect` cleanup (`removeEventListener`).

> El scroll suave ya estaba habilitado vía `html { scroll-behavior: smooth }` en `index.css`.

---

## 4. Componente `MobileMenu` — `src/components/shared/mobile-menu.tsx`

Drawer que se renderiza solo cuando `isOpen === true` (montaje/desmontaje). Estructura de dos capas:

| Capa | Elemento | Rol |
|---|---|---|
| Overlay | `div` con `onClick={onClose}` y `aria-hidden="true"` | Cierra al hacer click fuera |
| Panel | `div` fixed top con nav + CTAs | Contenido del menú |

El componente expone también la constante `NAV_LINKS` (array `{ label, href }[]`) importada por `Navbar` para evitar duplicación de datos.

### Props

```tsx
interface MobileMenuProps {
  id?: string        // usado como aria-controls desde el botón hamburguesa
  isOpen: boolean
  onClose: () => void
}
```

### Cierre

| Acción | Mecanismo |
|---|---|
| Tecla Escape | `useEffect` con `document.addEventListener('keydown', ...)` |
| Click en overlay | `onClick` del div overlay |
| Click en cualquier link | `onClick={onClose}` en cada `<a>` y `<Link>` |

### Accesibilidad

- `role="dialog"`, `aria-modal="true"`, `aria-label="Menú de navegación"`
- El botón hamburguesa tiene `aria-expanded` y `aria-controls` apuntando al `id` del drawer

---

## 5. Componente `Navbar` — `src/components/shared/navbar.tsx`

Header `fixed top-0 left-0 right-0 z-50`. Altura: `h-16` (64px). Contenedor interno: `max-w-7xl mx-auto px-6`.

### Estado de scroll

```tsx
const scrolled = useScrollPosition()

// sin scroll:  bg-zinc-950/80 backdrop-blur-sm
// con scroll:  bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-800
```

La transición entre estados es suave con `transition-all duration-300`.

### Layout desktop (≥ lg / 1024px)

```
[Logo]          [Funcionalidades · Precios · FAQ]          [Iniciar sesión | Registrarse]
```

- Nav central: `hidden lg:flex`, links anchor (`<a href="#...">`)
- CTAs: `<Link to="/login">` outline, `<Link to="/register">` sólido amber

### Layout mobile (< lg)

```
[Logo]                                           [Registrarse | ≡]
```

- Nav central oculta: `hidden lg:flex`
- CTA "Registrarse" siempre visible para no perder conversión
- Botón hamburguesa abre `<MobileMenu>`

---

## 6. Layouts en `App.tsx`

```tsx
// Rutas públicas: landing + legales (futuras)
function LandingLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      {/* Footer — US-008 */}
    </>
  )
}

// Rutas de auth: sin Navbar ni Footer
function AuthLayout() {
  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <LandingLayout />,
    children: [{ path: '/', element: <LandingPage /> }],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
])
```

---

## 7. Integración en `landing.tsx`

El `<main>` recibió `pt-16` para que el contenido no quede tapado por el header fixed:

```tsx
export function LandingPage() {
  return (
    <main className="pt-16">
      <HeroSection />
      ...
    </main>
  )
}
```

---

## 8. IDs de secciones requeridos

La navegación por anchors depende de que cada sección tenga su `id` en el elemento raíz:

| Sección | ID | Estado |
|---|---|---|
| Hero | `#hero` | ✅ US-001 |
| Features | `#features` | ✅ US-002 |
| Pricing | `#pricing` | ✅ US-003 |
| Early Access | `#early-access` | ✅ US-005 |
| FAQ | `#faq` | ⏳ US-007 (pendiente) |

---

## 9. Criterios de Verificación (DoD técnico)

- [x] `useScrollPosition` retorna `false` en top y `true` al scrollear > 20px
- [x] Listener removido en cleanup del `useEffect`
- [x] `MobileMenu` no se monta cuando `isOpen === false`
- [x] Drawer cierra con Escape, click en overlay, click en link
- [x] `Navbar` muestra bg semitransparente en top y sólido con borde al scrollear
- [x] Nav central y CTAs de login ocultos en mobile (`hidden lg:flex`)
- [x] "Registrarse" visible en mobile sin abrir drawer
- [x] `LandingLayout` renderiza `<Navbar />`, `AuthLayout` no
- [x] `LandingPage` tiene `pt-16` en `<main>`
- [x] 30 tests nuevos, 380 tests totales en verde
- [x] Sin errores de TypeScript
