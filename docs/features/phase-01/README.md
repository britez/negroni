# Fase 1 — Setup & Fundaciones

> **Objetivo:** Establecer las bases técnicas del producto: autenticación real, estructura del frontend conectada a la API, y primer flujo de onboarding funcional end-to-end.  
> **Público objetivo:** Equipo de desarrollo (backend, frontend) y UX Writing.  
> **Hito de éxito:** Un founder puede registrarse, iniciar sesión, y acceder al panel de su estudio desde la landing page.

---

## Historias de Usuario

| # | Historia | Prioridad | Puntos | Back | Front | UX |
|---|---|:---:|:---:|:---:|:---:|:---:|
| [US-101](./US-101-registro-founder.md) | Registro de Founder | 🔴 Crítica | 8 | 3 | 3 | 2 |
| [US-102](./US-102-login.md) | Login | 🔴 Crítica | 6 | 2 | 3 | 1 |
| [US-103](./US-103-app-layout-autenticado.md) | App Layout Autenticado (Sidebar + Header) | 🔴 Crítica | 5 | — | 5 | — |
| [US-104](./US-104-dashboard-founder.md) | Dashboard del Founder | 🔴 Crítica | 5 | — | 5 | — |

**Total estimado: 24 puntos**

---

## Orden de implementación

```
Semana 1
  └── US-101 Backend: hardening del endpoint register + tests
  └── US-101 Frontend: axios instance + zustand store (bloquea US-102)
  └── US-101 UX Writing: textos de errores de API + microcopy del slug

Semana 2
  └── US-101 Frontend: conectar RegisterForm + slugify + auth guard
  └── US-102 Backend: hardening login + código NO_ACTIVE_STUDIO + tests
  └── US-102 Frontend: useLogin + interceptor refresh + silent hydration
  └── US-102 UX Writing: mensajes de error de login

Semana 3
  └── US-103 Frontend: AppLayout (sidebar + header + drawer mobile)  ← bloquea US-104
  └── US-104 Frontend: Dashboard con KPIs, turnos, acciones rápidas y clientes (mock data)
```

---

## Dependencias entre historias

```
US-101 (axios.ts + zustand store) ──────────────► US-102 (login usa la misma infra)
US-101 (auth guard) ─────────────────────────────► US-102 (redirect post-login)US-102 (login funcional) ───────────────────► US-103 (AppLayout necesita sesión activa para probar)
US-103 (AppLayout + UserAvatar) ──────────────► US-104 (Dashboard vive dentro del layout)```

---

## Infraestructura compartida que se crea en esta fase

Las siguientes piezas se crean una sola vez en US-101 y son usadas por toda la app a partir de aquí:

| Artefacto | Archivo | Descripción |
|---|---|---|
| Axios instance | `site/src/lib/axios.ts` | Cliente HTTP con `withCredentials`, interceptores de token y refresh silencioso |
| Auth store | `site/src/store/use-auth-store.ts` | `accessToken` en memoria + `user` actual |
| Auth guard | `site/src/components/shared/auth-guard.tsx` | Protege rutas privadas, redirige a `/login` |
| `slugify` helper | `site/src/utils/slugify.ts` | Genera slugs URL-safe desde texto libre |
| `useLogout` hook | `site/src/features/auth/hooks/use-logout.ts` | Logout con limpieza garantizada |
| App layout | `site/src/pages/app-layout.tsx` | Wrapper de rutas autenticadas con sidebar + header |
| `AppSidebar` | `site/src/components/shared/app-sidebar.tsx` | Navegación vertical con grupos y estados |
| `AppHeader` | `site/src/components/shared/app-header.tsx` | Header del panel con avatar y dropdown |
| `UserAvatar` | `site/src/components/shared/user-avatar.tsx` | Avatar con iniciales, reutilizable en toda la app |
| `AppointmentStatusBadge` | `site/src/features/dashboard/components/` | Badge de estado de turno — migra a `ui/` en Fase 2 |
| `NAV_ITEMS` | `site/src/utils/nav-items.ts` | Constante de navegación del panel |

---

## Criterio de salida de Fase 1

La fase se considera **completada** cuando:

**Auth (US-101 + US-102)**
1. ✅ Un founder puede registrarse desde `/register` y queda autenticado
2. ✅ Un founder puede iniciar sesión desde `/login` y acceder a `/dashboard`
3. ✅ Al recargar la página, la sesión persiste (silent refresh con cookie)
4. ✅ Al cerrar sesión, el token se borra y redirige a `/login`
5. ✅ Las rutas `/dashboard/*` están protegidas y redirigen a `/login` si no hay sesión
6. ✅ Tests de integración del backend pasando para todos los casos de error

**Layout + Dashboard (US-103 + US-104)**
7. ✅ El founder ve el sidebar con todos los módulos (activos e inactivos) después de iniciar sesión
8. ✅ El header muestra el nombre del estudio, el avatar y el dropdown con logout
9. ✅ El logout desde el dropdown del header funciona correctamente
10. ✅ En mobile, el sidebar es accesible mediante hamburguesa
11. ✅ El dashboard muestra KPIs, turnos del día, acciones rápidas y clientes recientes con mock data
12. ✅ El banner de bienvenida aparece y puede cerrarse

---

*Última actualización: Fase 1 — Negroni v0.2*
