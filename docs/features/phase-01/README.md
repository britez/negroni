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

**Total estimado: 14 puntos**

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
```

---

## Dependencias entre historias

```
US-101 (axios.ts + zustand store) ──────────────► US-102 (login usa la misma infra)
US-101 (auth guard) ─────────────────────────────► US-102 (redirect post-login)
```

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

---

## Criterio de salida de Fase 1 (auth)

Las historias de auth se consideran **cerradas** cuando:

1. ✅ Un founder puede registrarse desde `/register` y queda autenticado
2. ✅ Un founder puede iniciar sesión desde `/login` y acceder a `/dashboard`
3. ✅ Al recargar la página, la sesión persiste (silent refresh con cookie)
4. ✅ Al cerrar sesión, el token se borra y redirige a `/login`
5. ✅ Las rutas `/dashboard/*` están protegidas y redirigen a `/login` si no hay sesión
6. ✅ Tests de integración del backend pasando para todos los casos de error

---

*Última actualización: Fase 1 — Negroni v0.2*
