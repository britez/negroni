# US-103 — App Layout: Sidebar y Header Autenticado

**Fase:** 1 — Setup & Fundaciones  
**Módulo:** `site` — Layout autenticado  
**Disciplina:** Frontend  
**Prioridad:** 🔴 Crítica  
**Estimación:** 5 puntos  
**Depende de:** US-101 (auth store con `user` y `role`)

---

## Historia de Usuario

> **Como** founder autenticado en Negroni,  
> **quiero** tener un panel de navegación persistente con acceso a los módulos del sistema y un header con mi información de cuenta,  
> **para** moverme entre secciones del panel sin perder el contexto de dónde estoy.

---

## Contexto

El `AppLayout` es el wrapper de **todas las rutas protegidas** (`/dashboard/*`). Es la estructura que el founder ve después de iniciar sesión. Reemplaza el placeholder actual de `DashboardPage` que no tiene navegación.

El layout tiene dos zonas:
- **Sidebar** (escritorio): navegación vertical fija a la izquierda, siempre visible.
- **Header** (todas las vistas): barra superior con nombre del estudio, avatar del usuario y acceso rápido a configuración/logout.
- **Drawer mobile**: el sidebar se convierte en un panel deslizable activado por hamburguesa.

En esta fase los links de navegación apuntan a rutas que **aún no existen** (`/dashboard/agenda`, etc.). Se renderizan con el estado visual correcto pero sin destino funcional — el objetivo es tener la estructura lista para cuando se implementen los módulos en Fase 2.

---

## Criterios de Aceptación

### Sidebar (desktop ≥ 1024px)

- [ ] Ancho fijo: `240px`, fondo oscuro diferenciado del contenido principal
- [ ] Logo de Negroni en la parte superior con link a `/dashboard`
- [ ] Secciones de navegación agrupadas:

  *(sin etiqueta de grupo — son los módulos principales del día a día)*
  - 🏠 Inicio → `/dashboard`
  - 🗓️ Agenda → `/dashboard/agenda` *(inactivo — Fase 2)*
  - 👤 Clientes → `/dashboard/clientes` *(inactivo — Fase 2)*
  - 🎨 Artistas → `/dashboard/artistas` *(inactivo — Fase 2)*

  **Gestión**

  > **Nota UX Writing:** el primer grupo no tiene etiqueta visible. "Principal" no describe contenido, describe posición — no aporta valor al usuario. "Gestión" se mantiene como separador para el segundo grupo porque sí describe lo que contiene.
  - 💳 Facturación → `/dashboard/facturacion` *(inactivo — Fase 2)*
  - 🖼️ Portfolio → `/dashboard/portfolio` *(inactivo — Fase 2)*
  - 📦 Inventario → `/dashboard/inventario` *(inactivo — Fase 2)*
  - 📊 Reportes → `/dashboard/reportes` *(inactivo — Fase 2)*

- [ ] El ítem activo tiene estilo visual destacado (fondo de acento, texto blanco)
- [ ] Los ítems inactivos (rutas aún sin implementar) se renderizan con opacidad reducida y sin cursor pointer, y muestran un badge `Próximamente` en hover
- [ ] Información del estudio en la parte inferior del sidebar:
  - Avatar con iniciales del founder (color generado desde el nombre)
  - Nombre completo del founder (desde `useAuthStore`)
  - Nombre del estudio (desde `useAuthStore` — campo `studioId` o nombre que se agregue al store)
  - Botón `Cerrar sesión` con ícono

### Header (todas las resoluciones)

- [ ] Altura: `56px`, borde inferior sutil, fondo igual al del área de contenido
- [ ] Lado izquierdo (mobile): botón hamburguesa para abrir el drawer del sidebar
- [ ] Lado derecho: 
  - Nombre del estudio (texto, truncado si es largo)
  - Avatar circular con iniciales del usuario — al hacer click abre un dropdown con:
    - `Mi perfil` → placeholder, ruta `/dashboard/perfil` *(Fase 2)*
    - `Configuración del estudio` → placeholder, ruta `/dashboard/configuracion` *(Fase 2)*
    - Separador
    - `Cerrar sesión` → llama a `useLogout()`

### Drawer mobile (< 1024px)

- [ ] El sidebar no se muestra en mobile — el contenido ocupa el ancho completo
- [ ] El botón hamburguesa en el header abre un drawer lateral desde la izquierda
- [ ] El drawer contiene exactamente los mismos ítems que el sidebar desktop
- [ ] Se cierra al navegar o al hacer click en el overlay
- [ ] El overlay tiene fondo semi-transparente oscuro

### Área de contenido

- [ ] El `<Outlet />` se renderiza a la derecha del sidebar (desktop) o debajo del header (mobile)
- [ ] Tiene su propio scroll — el sidebar es independiente del scroll del contenido
- [ ] Padding interno del área de contenido: `p-6` desktop, `p-4` mobile

---

## Estructura de archivos

```
site/src/
├── components/
│   └── shared/
│       ├── app-sidebar.tsx         ← componente del sidebar / drawer
│       ├── app-header.tsx          ← header del panel autenticado
│       └── user-avatar.tsx         ← avatar con iniciales (reutilizable)
├── pages/
│   └── app-layout.tsx              ← layout wrapper con <Outlet />
└── App.tsx                         ← registrar AppLayout en el router
```

### `app-layout.tsx` — estructura base

```tsx
export function AppLayout() {
  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      {/* Sidebar — oculto en mobile */}
      <AppSidebar />

      {/* Contenido principal */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

### Actualización en `App.tsx`

El router actualmente tiene `DashboardPage` dentro de `AuthGuard`. Debe refactorizarse para envolver las rutas protegidas con `AppLayout`:

```tsx
// Antes
{ element: <AuthGuard requireAuth={true} />, children: [
  { path: '/dashboard', element: <DashboardPage /> },
]}

// Después
{ element: <AuthGuard requireAuth={true} />, children: [
  { element: <AppLayout />, children: [
    { path: '/dashboard', element: <DashboardPage /> },
    // futuros módulos se agregan aquí (Fase 2+)
  ]}
]}
```

---

## Componente `UserAvatar`

Avatar reutilizable con iniciales generadas desde el nombre. Usado en sidebar y en el dropdown del header:

```tsx
interface UserAvatarProps {
  fullName: string
  size?: 'sm' | 'md' | 'lg'   // sm: 32px, md: 40px, lg: 48px
  className?: string
}

// Color del avatar determinístico desde el nombre (no cambia entre renders)
function getAvatarColor(name: string): string {
  const colors = [
    'bg-orange-500', 'bg-amber-500', 'bg-rose-500',
    'bg-violet-500', 'bg-cyan-500', 'bg-emerald-500',
  ]
  const index = name.charCodeAt(0) % colors.length
  return colors[index]
}
```

---

## Items de navegación

Centralizar los ítems de navegación como una constante en `app-sidebar.tsx` o en `src/utils/nav-items.ts`:

```ts
interface NavItem {
  label: string
  icon: string         // emoji o nombre de lucide-react icon
  href: string
  available: boolean   // false → renderizar como "Próximamente"
  group: 'operaciones' | 'gestion'   // 'operaciones' = sin label visible; 'gestion' = label "Gestión"
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Inicio',       icon: '🏠', href: '/dashboard',              available: true,  group: 'operaciones' },
  { label: 'Agenda',       icon: '🗓️', href: '/dashboard/agenda',       available: false, group: 'operaciones' },
  { label: 'Clientes',     icon: '👤', href: '/dashboard/clientes',     available: false, group: 'operaciones' },
  { label: 'Artistas',     icon: '🎨', href: '/dashboard/artistas',     available: false, group: 'operaciones' },
  { label: 'Facturación',  icon: '💳', href: '/dashboard/facturacion',  available: false, group: 'gestion'   },
  { label: 'Portfolio',    icon: '🖼️', href: '/dashboard/portfolio',    available: false, group: 'gestion'   },
  { label: 'Inventario',   icon: '📦', href: '/dashboard/inventario',   available: false, group: 'gestion'   },
  { label: 'Reportes',     icon: '📊', href: '/dashboard/reportes',     available: false, group: 'gestion'   },
]
```

---

## Diseño y UX

- **Paleta del panel:** fondo del sidebar `bg-zinc-900`, fondo del contenido `bg-zinc-950`, header `bg-zinc-950` con border-bottom `border-zinc-800`
- **Ítem activo:** `bg-brand-500/10 text-brand-400 border-l-2 border-brand-500`
- **Ítem hover:** `hover:bg-zinc-800 hover:text-zinc-100`
- **Ítem deshabilitado:** `opacity-40 cursor-default` + badge `Próximamente` visible en hover (tooltip o badge inline)
- **Separador entre grupos:** label del grupo en uppercase pequeño y con opacidad reducida (`text-xs text-zinc-500 uppercase tracking-wider`)
- El sidebar tiene `overflow-y-auto` propio para no romper si el listado crece en fases futuras

---

## Dependencias

- US-101 — `useAuthStore` con `user.fullName` disponible
- US-102 — `useLogout()` hook disponible
- US-104 (Dashboard) — el primer `<Outlet />` que se renderiza dentro del `AppLayout`

---

## Definition of Done

- [ ] `AppLayout` creado en `pages/app-layout.tsx` con sidebar + header + outlet
- [ ] `AppSidebar` renderiza todos los ítems agrupados con estados activo/inactivo/próximamente
- [ ] `AppHeader` con nombre del estudio, avatar y dropdown funcional (logout operativo)
- [ ] `UserAvatar` con iniciales y color determinístico
- [ ] Drawer mobile abre/cierra con hamburguesa y overlay
- [ ] Ítem activo se actualiza al navegar (usa `NavLink` de React Router)
- [ ] `App.tsx` actualizado: rutas protegidas envueltas en `AppLayout`
- [ ] `DashboardPage` existente sigue funcionando dentro del nuevo layout
- [ ] Responsive validado: sidebar visible en ≥1024px, drawer en <1024px
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
