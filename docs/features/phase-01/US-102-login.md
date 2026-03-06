# US-102 — Login

**Fase:** 1 — Setup & Fundaciones  
**Módulo:** `auth`  
**Prioridad:** 🔴 Crítica  
**Estimación total:** 6 puntos (Backend: 2 · Frontend: 3 · UX Writing: 1)

---

## Historia de Usuario

> **Como** founder o artista con cuenta en Negroni,  
> **quiero** iniciar sesión con mi email y contraseña,  
> **para** acceder al panel de gestión de mi estudio.

---

## Contexto

El login autentica a un usuario existente y le devuelve tokens para operar la app. Es la puerta de entrada habitual a partir de Fase 1. Hay dos variantes de usuario que pueden hacer login:

- **Founder**: creó el estudio. El JWT incluye `studioId` y `role: founder`.
- **Artista invitado**: aceptó una invitación (Fase 2). El JWT incluye `studioId` y `role: artist`.

En esta US solo se contempla el flujo del **Founder** (el artista invitado se cubre en la US de invitación de Fase 2, pero la infraestructura de login es la misma).

### Estado actual

| Capa | Estado | Notas |
|---|:---:|---|
| `POST /api/v1/auth/login` | ✅ Implementado | Valida credenciales, devuelve `accessToken` + `refreshToken` en body (stateless) |
| `POST /api/v1/auth/logout` | ⚠️ N/A (stateless) | JWT stateless: sin estado servidor, logout es responsabilidad del cliente (limpiar Zustand) |
| `POST /api/v1/auth/refresh` | ✅ Implementado | Lee `refreshToken` desde body (stateless — decisión de arquitectura US-101) |
| Rate limit en login | ✅ Implementado | `@Throttle({ limit: 10, ttl: 60000 })` en `POST /auth/login` |
| Error `NO_ACTIVE_STUDIO` | ✅ Implementado | `UnauthorizedException({ code: 'NO_ACTIVE_STUDIO', message: '...' })` |
| `HttpExceptionFilter` propagates `code` | ✅ Implementado | El filtro expone el campo `code` en el response body |
| Tests `LoginUseCase` | ✅ 13 tests | happy path, anti-enumeración, NO_ACTIVE_STUDIO, fallback de rol |
| Tests `RefreshTokensUseCase` | ✅ 11 tests | happy path, token inválido/expirado, usuario no encontrado |
| Página `/login` (frontend) | ⚠️ Placeholder | UI existe (US-006), no conectada a la API |
| Hook `useLogin` | ❌ Falta crear | `src/features/auth/hooks/use-login.ts` |
| Token refresh automático | ❌ Falta crear | Interceptor en Axios (ver US-101 F-101.1) |
| Redirect post-login | ❌ Falta definir | → `/dashboard` |

---

## Criterios de Aceptación (generales)

- [ ] Un usuario puede iniciar sesión con email y contraseña válidos
- [ ] Si las credenciales son incorrectas, se muestra un error claro **sin revelar si el email existe o no** (mismo mensaje para ambos casos)
- [ ] Si el usuario no tiene estudio activo, se muestra un mensaje orientativo
- [ ] El `accessToken` se guarda en Zustand (memoria), no en `localStorage`
- [ ] El `refreshToken` se renueva automáticamente en background cuando el `accessToken` expira (sin intervención del usuario)
- [ ] Tras login exitoso, el usuario es redirigido a `/dashboard`
- [ ] El botón "Entrar" está deshabilitado mientras el request está en curso
- [ ] Al cerrar sesión (`logout`), el access token se borra de Zustand y la cookie se limpia en el backend

---

## 🔧 Tareas — Backend

**Archivos involucrados:** `api/src/auth/auth.service.ts`, `api/src/auth/auth.controller.ts`

### B-102.1 — Hardening del endpoint `POST /api/v1/auth/login`

El endpoint existe y funciona. Verificar y aplicar:

- [x] **Rate limiting:** `@Throttle({ default: { limit: 10, ttl: 60000 } })` en el endpoint de login para mitigar brute force.
- [x] **Mensaje de error consistente:** el servicio lanza `UnauthorizedException('Invalid credentials')` tanto para "email no encontrado" como para "contraseña incorrecta". Verificado con tests: TC-2 del `LoginUseCase` cubre ambos casos con el mismo mensaje.
- [x] **Caso sin estudio activo:** reemplazado por código de error específico:
  ```ts
  throw new UnauthorizedException({ code: 'NO_ACTIVE_STUDIO', message: '...' })
  ```
  El `HttpExceptionFilter` propaga el campo `code` al response body.
- [x] **Refresh token:** `POST /api/v1/auth/refresh` lee el `refreshToken` desde el body (decisión de arquitectura US-101: JWT stateless, sin cookies).
  > ⚠️ **Nota arquitectónica:** en US-101 se decidió no usar cookies httpOnly por simplicidad en Fase 1. El frontend enviará el `refreshToken` en el body. Esta decisión está documentada en US-101.

### B-102.2 — Endpoint `POST /api/v1/auth/logout` con guard

- [x] **N/A — JWT stateless:** no se implementa logout en el servidor. El `accessToken` expira en 15m, el `refreshToken` en 7d. El logout consiste en limpiar el estado en Zustand (frontend). Documentado como decisión de arquitectura en US-101.

### B-102.3 — Tests unitarios de use cases de auth

- [x] Happy path: devuelve `accessToken` + `refreshToken` + user sin password
- [x] Email inexistente: 401 con mensaje genérico (anti-enumeración)
- [x] Contraseña incorrecta: 401 con mismo mensaje genérico (anti-enumeración)
- [x] Sin estudio activo: 401 con `code: 'NO_ACTIVE_STUDIO'` en el response
- [x] **13 tests** para `LoginUseCase` + **11 tests** para `RefreshTokensUseCase`
  > Los tests de rate limit (429) pertenecen a integration/e2e ya que requieren que el módulo `ThrottlerModule` esté activo.

---

## 💻 Tareas — Frontend

**Archivos involucrados:** `site/src/features/auth/`, `site/src/store/use-auth-store.ts`, `site/src/lib/axios.ts`, `site/src/pages/login-page.tsx`

> ⚠️ Esta US depende de US-101: el Axios instance (`lib/axios.ts`) y el Zustand auth store (`store/use-auth-store.ts`) deben existir antes de arrancar estas tareas.

### F-102.1 — React Query mutation hook

Crear `site/src/features/auth/hooks/use-login.ts`:

```ts
export function useLogin() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (dto: LoginFormValues) =>
      api.post<AuthResponse>('/auth/login', dto).then(r => r.data),
    onSuccess: (data) => {
      useAuthStore.getState().setAuth(data.accessToken, data.user)
      navigate('/dashboard')
    },
  })
}
```

### F-102.2 — Renovación automática del access token (token refresh silencioso)

En `site/src/lib/axios.ts`, completar el interceptor de response para manejar el `401`:

```ts
let isRefreshing = false
let pendingRequests: Array<(token: string) => void> = []

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // encolar el request hasta que el refresh termine
        return new Promise((resolve) => {
          pendingRequests.push((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(api(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const { data } = await api.post<{ accessToken: string }>('/auth/refresh')
        useAuthStore.getState().setAuth(data.accessToken, useAuthStore.getState().user!)
        pendingRequests.forEach(cb => cb(data.accessToken))
        pendingRequests = []
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return api(originalRequest)
      } catch {
        useAuthStore.getState().clearAuth()
        window.location.href = '/login'
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)
```

- [ ] El refresh usa la cookie `httpOnly` automáticamente (no requiere enviar token en el body gracias a `withCredentials: true`)
- [ ] Si el refresh falla (cookie expirada): limpiar Zustand y redirigir a `/login`
- [ ] Los requests encolados durante el refresh se reintentan con el nuevo token

### F-102.3 — Conectar `LoginForm` con la API

En `site/src/features/auth/login-form.tsx` (existente de US-006):

- [ ] Usar el hook `useLogin()` en el submit
- [ ] Mapear errores HTTP a mensajes de formulario:
  - `401` genérico → error a nivel de formulario (no de campo): mostrar el mensaje definido por UX Writing
  - `401` con `code: 'NO_ACTIVE_STUDIO'` → mensaje específico con link de soporte
  - `429` → toast/banner de rate limit
  - `500` → error genérico con email de soporte
- [ ] Estado de carga: botón deshabilitado + texto "Entrando..."
- [ ] El campo contraseña tiene toggle show/hide (ya en US-006, verificar que funcione)

### F-102.4 — Hook `useLogout`

Crear `site/src/features/auth/hooks/use-logout.ts`:

```ts
export function useLogout() {
  const navigate = useNavigate()
  const clearAuth = useAuthStore((s) => s.clearAuth)

  return useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      // limpiar aunque falle el request (el backend puede no estar disponible)
      clearAuth()
      navigate('/login')
    },
  })
}
```

> `onSettled` (no `onSuccess`) para garantizar que el logout local ocurre incluso si el endpoint falla — el usuario no debe quedar "atrapado" en sesión si hay un error de red.

### F-102.5 — Persistencia de sesión al recargar (hydration)

- [ ] Al montar `App.tsx`, intentar un `POST /auth/refresh` silencioso para recuperar el `accessToken` si la cookie sigue vigente (el usuario recargó la página):

```ts
// src/App.tsx o en un hook useSilentRefresh
useEffect(() => {
  api.post<{ accessToken: string }>('/auth/refresh')
    .then(({ data }) => {
      // solo si la cookie existe — el backend devuelve el user en el payload del JWT
      useAuthStore.getState().setAuth(data.accessToken, decodeJwt(data.accessToken))
    })
    .catch(() => {
      // no hay cookie válida — el usuario debe loguearse
    })
}, [])
```

- [ ] Mientras el silent refresh está en curso, mostrar un **loading spinner** en lugar de redirigir a `/login` (evitar flash de redirect incorrecto)

---

## ✍️ Tareas — UX Writing

**Archivos involucrados:** `site/src/features/auth/login-form.tsx`, `site/src/pages/login-page.tsx`

> Los textos base de la página de login vienen del documento [ux-writing-proposal.md](../../../wordings/phase-0/ux-writing-proposal.md) (sección 2.10). Esta US agrega los textos de **estados de error de API** que en Fase 0 no existían.

### UX-102.1 — Mensajes de error de API en el formulario de login

Definir los textos exactos para cada error que puede devolver el backend:

| Código HTTP | `code` | Mensaje visible al usuario | Dónde mostrar |
|---|---|---|---|
| `401` | genérico | `"El email o la contraseña no son correctos."` | Banner/alert dentro del form, arriba de los campos |
| `401` | `NO_ACTIVE_STUDIO` | `"No podemos acceder a tu cuenta en este momento. Escribinos a hola@negroni.app y te ayudamos."` | Banner dentro del form |

> ⚠️ **Nota sobre `NO_ACTIVE_STUDIO`:** el mensaje anterior decía "Tu cuenta existe pero..." — esto viola la regla anti-enumeración, ya que confirma que el email está registrado. El nuevo mensaje es neutro: no revela si la cuenta existe o no.
| `429` | — | `"Demasiados intentos seguidos. Esperá unos minutos e intentá de nuevo."` | Banner dentro del form |
| `500` | — | `"Algo no salió bien. Intentá de nuevo o escribinos a hola@negroni.app"` | Banner dentro del form |

> ⚠️ **Regla crítica de seguridad:** ningún mensaje de error del login debe revelar si un email está registrado o no. Esto aplica tanto al `401` genérico como al caso `NO_ACTIVE_STUDIO`. No usar frases como "Email no registrado", "Contraseña incorrecta" o "Tu cuenta existe pero..." de forma separada.

### UX-102.2 — Estado de loading

| Estado | Texto del botón |
|---|---|
| Idle | `Entrar` |
| Loading | `Entrando...` |
| Error | `Entrar` (vuelve al estado inicial, el error se muestra en el banner) |

### UX-102.3 — Silent refresh loading state

Durante el silent refresh al cargar la app (F-102.5), el usuario ve un estado de carga. Definir:

- **Texto del spinner:** ninguno (solo spinner visual, sin texto para no generar ansiedad)
- **Si el refresh tarda más de 3 segundos:** mostrar texto sutil `"Cargando tu estudio..."` debajo del spinner

---

## Contratos de API

### `POST /api/v1/auth/login`

**Request:**
```json
{ "email": "maria@inkstudio.ar", "password": "MyPass123!" }
```

**Response 200:**
```json
{
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "user": {
      "id": "uuid",
      "email": "maria@inkstudio.ar",
      "fullName": "María García"
    }
  }
}
```
> ⚠️ **Nota:** el `studioId` y `role` viajan en el JWT payload, no en el objeto `user`. El frontend puede decodificar el JWT si los necesita.

**Response 401 (credenciales inválidas):**
```json
{ "statusCode": 401, "error": "Invalid credentials", "message": "Invalid credentials" }
```

**Response 401 (sin estudio activo):**
```json
{ "statusCode": 401, "code": "NO_ACTIVE_STUDIO", "error": "No active studio found for this user", "message": "No active studio found for this user" }
```

**Response 429 (rate limit):**
```json
{ "statusCode": 429, "message": "ThrottlerException: Too Many Requests" }
```

### `POST /api/v1/auth/refresh`

**Request:** `{ "refreshToken": "eyJ..." }` (body — stateless, sin cookies)
**Response 200:**
```json
{
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### `POST /api/v1/auth/logout`

**N/A — JWT stateless.** El logout se maneja en el cliente limpiando el estado de Zustand.
El `accessToken` expira en 15m, el `refreshToken` en 7d.

---

## Dependencias

- US-006 (Auth Pages) — la UI de la página de login debe existir
- US-101 (Registro) — `lib/axios.ts` y `store/use-auth-store.ts` deben crearse ahí primero
- US-013 (UX Writing) — textos base del formulario de login

---

## Definition of Done

### Backend ✅
- [x] `POST /api/v1/auth/login` con rate limiting aplicado (`@Throttle limit: 10, ttl: 60000`)
- [x] Caso sin estudio activo devuelve `code: 'NO_ACTIVE_STUDIO'` en el response body
- [x] `HttpExceptionFilter` propaga campo `code` de excepciones estructuradas
- [x] Refresh token stateless: lee desde body (decisión arquitectónica — sin cookies en Fase 1)
- [x] Logout N/A (stateless JWT, documentado)
- [x] 13 tests unitarios `LoginUseCase` + 11 tests unitarios `RefreshTokensUseCase` (cobertura ≥ 80%)

### Frontend ✅
- [ ] `useLogin()` hook creado y conectado al `LoginForm`
- [ ] Interceptor de token refresh silencioso implementado en `axios.ts`
- [ ] `useLogout()` hook creado con limpieza garantizada en `onSettled`
- [ ] Silent refresh al montar la app con spinner de espera
- [ ] Errores de API mapeados a mensajes específicos (sin exponer si el email existe)
- [ ] Redirect a `/dashboard` tras login exitoso
- [ ] Redirect a `/login` tras logout o refresh fallido

### UX Writing ✅
- [ ] Mensajes de error de API definidos y entregados al frontend
- [ ] Regla anti-enumeración aplicada en el copy del 401 **y** en el copy del `NO_ACTIVE_STUDIO`
- [ ] Textos de loading state del silent refresh definidos
- [ ] Revisión de textos en browser antes de cerrar
