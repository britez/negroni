# US-101 — Registro de Founder

**Fase:** 1 — Setup & Fundaciones  
**Módulo:** `auth` · `users` · `studios`  
**Prioridad:** 🔴 Crítica  
**Estimación total:** 8 puntos (Backend: 3 · Frontend: 3 · UX Writing: 2)

---

## Historia de Usuario

> **Como** dueño de un estudio de tatuaje que llegó desde la landing,  
> **quiero** crear mi cuenta y registrar mi estudio en Negroni en un solo paso,  
> **para** acceder al panel de gestión y empezar a operar.

---

## Contexto

El registro es el primer paso del onboarding real. Crea tres recursos de forma atómica: `User`, `Studio` y `StudioMembership` (con `role: founder`, `status: active`). El Founder queda autenticado inmediatamente después del registro — no hay un paso de "verificar email" en MVP.

### Estado actual

| Capa | Estado | Notas |
|---|:---:|---|
| `POST /api/v1/auth/register` | ✅ Implementado | Crea User + Studio + Membership. Devuelve `accessToken` + `refreshToken` en cookie. |
| `RegisterDto` | ✅ Implementado | `email`, `password`, `fullName`, `studioName`, `studioSlug` |
| Página `/register` (frontend) | ⚠️ Placeholder | UI existe (US-006), no conectada a la API |
| Zustand auth store | ❌ Falta crear | `src/store/use-auth-store.ts` |
| React Query mutation hook | ❌ Falta crear | `src/features/auth/hooks/use-register.ts` |
| Axios instance con interceptors | ❌ Falta crear | `src/lib/axios.ts` |
| Redirect post-registro | ❌ Falta definir | ¿A dónde va el usuario después de registrarse? → `/dashboard` |

---

## Criterios de Aceptación (generales)

- [ ] Un founder puede crear su cuenta con: nombre completo, email, contraseña y nombre del estudio
- [ ] El slug del estudio se genera automáticamente desde el nombre del estudio (frontend)
- [ ] Si el email ya existe, se muestra un error específico (no genérico)
- [ ] Si el slug ya existe, el backend genera uno alternativo con sufijo numérico (ver tarea backend)
- [ ] El usuario queda autenticado inmediatamente tras el registro (sin verificar email en MVP)
- [ ] El `accessToken` se guarda en memoria (Zustand), nunca en `localStorage`
- [ ] El `refreshToken` viaja en cookie `httpOnly` — el frontend no lo maneja directamente
- [ ] Tras el registro exitoso, el usuario es redirigido a `/dashboard`

---

## 🔧 Tareas — Backend

**Archivos involucrados:** `api/src/auth/`, `api/src/users/`, `api/src/studios/`

### B-101.1 — Verificar y endurecer el endpoint `POST /api/v1/auth/register`

El servicio existe pero tiene gaps que deben resolverse antes de conectar el frontend:

- [ ] **Slug auto-fallback:** si el `studioSlug` enviado ya existe, reintentar hasta 3 veces con sufijo (`-2`, `-3`, etc.) antes de devolver error. Actualmente lanza `ConflictException` inmediatamente.
  ```ts
  // auth.service.ts — lógica sugerida
  let slug = dto.studioSlug
  let attempt = 1
  while (await this.studiosService.slugExists(slug)) {
    slug = `${dto.studioSlug}-${++attempt}`
    if (attempt > 5) throw new ConflictException('Could not generate unique slug')
  }
  ```
- [ ] **Rate limiting en `/auth/register`:** aplicar `@Throttle({ default: { limit: 5, ttl: 60000 } })` para evitar spam de cuentas.
- [ ] **Validación de contraseña robusta** en `RegisterDto`: agregar `@Matches(/[A-Z]/)` y `@Matches(/[0-9]/)` con mensajes descriptivos.
- [ ] **Respuesta del registro** no debe incluir `password` ni `password_hash` en el objeto `user` devuelto. Verificar que `ClassSerializerInterceptor` + `@Exclude()` en la entidad funcione correctamente.
- [ ] **Test de integración** para `POST /api/v1/auth/register`:
  - Caso happy path: crea user + studio + membership
  - Caso email duplicado: 409 `ConflictException`
  - Caso slug duplicado: resuelve con sufijo
  - Caso password inválida: 400 con mensaje de campo

### B-101.2 — Endpoint `POST /api/v1/auth/logout`

- [ ] Verificar que el endpoint limpia la cookie `refresh_token` correctamente en producción (flag `secure: true`).
- [ ] Agregar `@UseGuards(JwtGuard)` al endpoint de logout — solo usuarios autenticados pueden hacer logout.

### B-101.3 — Swagger documentation

- [ ] `@ApiOperation` y `@ApiResponse` completos en `AuthController`:
  - `register`: `201`, `400` (validación), `409` (email duplicado)
  - Documentar el schema de `AuthTokens` response

---

## 💻 Tareas — Frontend

**Archivos involucrados:** `site/src/features/auth/`, `site/src/store/`, `site/src/lib/`, `site/src/pages/register-page.tsx`

### F-101.1 — Instancia de Axios con interceptors

Crear `site/src/lib/axios.ts`:

```ts
import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,     // necesario para que el browser envíe la cookie refresh_token
})

// Request interceptor: inyectar accessToken desde Zustand store
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: renovar token si recibe 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      // intentar refresh — ver F-102.2
    }
    return Promise.reject(error)
  },
)
```

### F-101.2 — Zustand auth store

Crear `site/src/store/use-auth-store.ts`:

```ts
interface AuthState {
  accessToken: string | null
  user: AuthUser | null      // { id, email, fullName, studioId, role }
  setAuth: (token: string, user: AuthUser) => void
  clearAuth: () => void
}
```

- [ ] El `accessToken` vive **solo en memoria** (Zustand). No usar `localStorage` ni `sessionStorage`.
- [ ] El `user` incluye: `id`, `email`, `fullName`, `studioId`, `role` (extraídos de la respuesta del API)
- [ ] `clearAuth()` resetea ambos campos (se llama en logout)

### F-101.3 — React Query mutation hook

Crear `site/src/features/auth/hooks/use-register.ts`:

```ts
export function useRegister() {
  return useMutation({
    mutationFn: (dto: RegisterFormValues) =>
      api.post<AuthResponse>('/auth/register', dto).then(r => r.data),
    onSuccess: (data) => {
      useAuthStore.getState().setAuth(data.accessToken, data.user)
    },
  })
}
```

### F-101.4 — Conectar `RegisterForm` con la API

En `site/src/features/auth/register-form.tsx` (existente de US-006):

- [ ] Auto-generar `studioSlug` a partir del `studioName` usando un helper `slugify`:
  ```ts
  // src/utils/slugify.ts
  export function slugify(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')  // quitar acentos
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
  }
  ```
  El slug se muestra como campo de texto editable (pre-rellenado, pero el usuario puede modificarlo) con prefijo visual `negroni.app/`
- [ ] Usar el hook `useRegister()` para el submit
- [ ] Mapear errores HTTP a mensajes de campo:
  - `409` con mensaje "email" → error en campo email: `"Este email ya tiene cuenta en Negroni"`
  - `409` con mensaje "slug" → error en campo slug: `"Este nombre de estudio ya está en uso, modificá el slug"`
  - `400` → errores de validación por campo (los devuelve el backend con `field` en el payload)
  - `500` → error general en el formulario
- [ ] Tras `onSuccess`: llamar `navigate('/dashboard')` con React Router

### F-101.5 — Schema Zod del formulario de registro

Actualizar el schema en `register-form.tsx` para incluir `studioSlug`:

```ts
const registerSchema = z.object({
  fullName: z.string().min(2, 'Ingresá tu nombre completo'),
  email: z.string().email('Email inválido'),
  password: z.string()
    .min(8, 'Al menos 8 caracteres')
    .regex(/[A-Z]/, 'Agregá al menos una letra mayúscula')
    .regex(/[0-9]/, 'Agregá al menos un número'),
  studioName: z.string().min(2, 'Ingresá el nombre de tu estudio'),
  studioSlug: z.string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Solo letras minúsculas, números y guiones'),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'Debés aceptar los términos' }),
  }),
})
```

### F-101.6 — Auth guard básico

Crear `site/src/components/shared/auth-guard.tsx`:

- [ ] Si el usuario NO está autenticado y accede a `/dashboard/*`, redirigir a `/login`
- [ ] Si el usuario YA está autenticado y accede a `/login` o `/register`, redirigir a `/dashboard`

---

## ✍️ Tareas — UX Writing

**Archivos involucrados:** `site/src/features/auth/register-form.tsx`, `site/src/pages/register-page.tsx`

> Los textos base de la página de registro vienen del documento [ux-writing-proposal.md](../../../wordings/phase-0/ux-writing-proposal.md) (sección 2.11). Esta US agrega los textos de **estados de error de API** que en Fase 0 no existían porque la API no estaba conectada.

### UX-101.1 — Mensajes de error de API en el formulario de registro

Definir los textos exactos para cada error que puede devolver el backend:

| Código HTTP | Causa | Mensaje visible al usuario | Dónde mostrar |
|---|---|---|---|
| `409` (email) | Email ya registrado | `"Ya existe una cuenta con ese email. ¿Querés iniciar sesión?"` + link a `/login` | Debajo del campo email |
| `409` (slug) | Slug de estudio duplicado | `"Ese nombre de estudio ya está en uso. Probá con una variación, por ejemplo agregando tu ciudad."` | Debajo del campo de dirección web |
| `400` (password) | No cumple requisitos | Mensajes inline por regla (ya en el schema Zod) | Debajo del campo password |
| `429` (rate limit) | Demasiados intentos | `"Demasiados intentos. Esperá unos minutos e intentá de nuevo."` | Banner/toast superior |
| `500` | Error inesperado | `"Algo no salió bien de nuestro lado. Intentá de nuevo o escribinos a hola@negroni.app"` | Banner inferior del form |

### UX-101.2 — Campo slug: microcopy y estado de ayuda

El campo slug es técnico y puede generar fricción. Definir:

- **Label:** `Dirección web de tu estudio`
- **Helper text** (siempre visible debajo del campo): `"Así te van a encontrar tus clientes: negroni.app/tu-estudio"`
- **Helper text cuando el slug es auto-generado:** `"Generada automáticamente desde el nombre. Podés editarla."` (desaparece al enfocar)
- **Caracteres permitidos hint:** `"Solo letras minúsculas, números y guiones. Sin espacios ni caracteres especiales."`
- El campo muestra un prefix visual no editable: `negroni.app/` antes del input

### UX-101.3 — Indicador de fortaleza de contraseña

Definir los estados del indicador visual de fortaleza de contraseña:

| Nivel | Condición | Label | Color |
|---|---|---|---|
| Débil | < 8 chars o sin mayúscula/número | `Contraseña débil` | Rojo |
| Regular | ≥ 8 chars + mayúscula + número | `Contraseña regular` | Amarillo |
| Fuerte | Regular + ≥ 1 carácter especial | `Contraseña fuerte` | Verde |

---

## Contratos de API

### `POST /api/v1/auth/register`

**Request:**
```json
{
  "email": "maria@inkstudio.ar",
  "password": "MyPass123!",
  "fullName": "María García",
  "studioName": "Ink & Soul Tattoo",
  "studioSlug": "ink-soul-tattoo"
}
```

**Response 201:**
```json
{
  "accessToken": "eyJ...",
  "user": {
    "id": "uuid",
    "email": "maria@inkstudio.ar",
    "fullName": "María García",
    "studioId": "uuid",
    "role": "founder"
  }
}
```
+ Cookie `refresh_token` (httpOnly, secure en prod)

**Response 409:**
```json
{ "statusCode": 409, "message": "A user with this email already exists" }
```

**Response 400:**
```json
{
  "statusCode": 400,
  "message": ["password must be longer than or equal to 8 characters"],
  "error": "Bad Request"
}
```

---

## Dependencias

- US-006 (Auth Pages) — la UI de la página de registro debe existir
- US-013 (UX Writing) — textos base del formulario
- Fase 1 Setup: Axios instance, Zustand store y React Query client configurados (estos se crean en esta misma US)
- `VITE_API_URL` configurada en `.env`

---

## Definition of Done

### Backend ✅
- [ ] `POST /api/v1/auth/register` crea User + Studio + Membership de forma atómica
- [ ] Slug duplicado resuelto con fallback automático
- [ ] Rate limiting aplicado en el endpoint
- [ ] Password sin `@Exclude()` leak en ninguna respuesta
- [ ] Tests de integración pasando con los 4 casos de prueba definidos
- [ ] Swagger documentado con `@ApiResponse` para 201, 400 y 409

### Frontend ✅
- [ ] `src/lib/axios.ts` creado con `withCredentials: true`
- [ ] `src/store/use-auth-store.ts` creado (token en memoria, no localStorage)
- [ ] `useRegister()` hook creado en `features/auth/hooks/`
- [ ] `studioSlug` se auto-genera desde `studioName` en tiempo real
- [ ] Errores de API mapeados a mensajes de campo específicos
- [ ] Tras registro exitoso: redirect a `/dashboard`
- [ ] Auth guard implementado: rutas protegidas redirigen a `/login`

### UX Writing ✅
- [ ] Textos de error de API definidos y entregados al frontend
- [ ] Microcopy del campo "Dirección web" documentado y aplicado (sin tecnicismos visibles al usuario)
- [ ] Estados del indicador de contraseña definidos (Débil / Regular / Fuerte)
- [ ] Mensajes de error Zod revisados con voz imperativa cercana
- [ ] Revisión de textos en browser antes de cerrar
