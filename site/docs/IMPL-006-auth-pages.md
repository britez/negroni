# IMPL-006 — Análisis de Implementación: Auth Pages (Login & Register)

**Referencia US:** [US-006 — Auth Pages](../../docs/features/phase-0/US-006-auth-pages.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Autenticación  
**Prioridad:** 🔴 Crítica  
**Estimación:** 5 puntos  
**Fecha de análisis:** 2026-03-06  

---

## 1. Resumen de la User Story

Dos páginas de autenticación completas con UI y validaciones en cliente. En Fase 0 los formularios usan **stubs** sin conexión a backend; en Fase 1 se conectarán a `POST /api/v1/auth/login` y `POST /api/v1/auth/register`.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| `/login` | Formulario email + contraseña, toggle show/hide, estado de carga, mensaje Fase 0 |
| `/register` | Formulario 5 campos + indicador de fortaleza de contraseña + checkbox de términos |
| Validaciones | React Hook Form + Zod, mensajes bajo cada campo |
| Hook de dominio | `useAuth()` expone `{ login, register }` — regla: componentes nunca llaman `useMutation` directamente |
| Layouts | `AuthLayout` en `App.tsx` — estas rutas no renderizan `<Navbar>` |

---

## 2. Estructura de archivos creados

```
site/src/
├── features/
│   └── auth/
│       ├── schemas.ts                     ← loginSchema + registerSchema + tipos inferidos
│       ├── components/
│       │   ├── password-input.tsx         ← input contraseña reutilizable con toggle show/hide
│       │   ├── password-input.test.tsx    ← 8 tests
│       │   ├── password-strength.tsx      ← indicador visual 3 barras (Débil / Media / Fuerte)
│       │   ├── password-strength.test.tsx ← 13 tests
│       │   ├── login-form.tsx             ← formulario login (RHF + Zod + useAuth)
│       │   ├── login-form.test.tsx        ← 11 tests
│       │   ├── register-form.tsx          ← formulario registro (RHF + Zod + useAuth)
│       │   └── register-form.test.tsx     ← 11 tests
│       └── hooks/
│           ├── use-auth.ts                ← hook de dominio unificado
│           └── use-auth.test.tsx          ← 8 tests
├── pages/
│   ├── login-page.tsx                     ← ruta /login — layout centrado
│   ├── login-page.test.tsx                ← 6 tests
│   ├── register-page.tsx                  ← ruta /register — layout centrado
│   └── register-page.test.tsx             ← 5 tests
└── test/
    └── render-with-providers.tsx          ← helper: MemoryRouter + QueryClientProvider
```

**Total: 62 tests nuevos** (8 + 13 + 11 + 11 + 8 + 6 + 5).

---

## 3. Schemas Zod — `src/features/auth/schemas.ts`

> **Nota Zod v4:** `z.email()` directamente (no `z.string().email()`).  
> Las contraseñas usan `.refine()` en lugar de `.regex()` — Zod v4 deprecó `.regex()`.

```ts
export const loginSchema = z.object({
  email: z.email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
})

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Ingresá tu nombre completo'),
  email: z.email('Email inválido'),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .refine((v) => /[A-Z]/.test(v), 'Debe tener al menos una mayúscula')
    .refine((v) => /[0-9]/.test(v), 'Debe tener al menos un número'),
  studioName: z.string().min(2, 'Ingresá el nombre de tu estudio'),
  acceptTerms: z.boolean().refine((v) => v === true, 'Debés aceptar los términos'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
```

---

## 4. Hook de dominio `useAuth` — `src/features/auth/hooks/use-auth.ts`

> **Regla de arquitectura (REFERENCE.md):** Los componentes nunca llaman `useMutation` directamente. Toda interacción con servidor pasa por un hook de dominio co-localizado en el feature.

```ts
// Fase 0 — stubs (no-op async)
// TODO Fase 1: reemplazar con llamadas reales via api de axios
// login    → POST /api/v1/auth/login
// register → POST /api/v1/auth/register

export function useAuth() {
  const login = useMutation({ mutationFn: loginStub })
  const register = useMutation({ mutationFn: registerStub })
  return { login, register }
}
```

- Hook único en lugar de dos separados (`useLogin` + `useRegister`) — decisión de diseño para mantener un único punto de entrada al feature de auth.
- Retorna las `UseMutationResult` completas; los componentes consumen `.mutate()`, `.isPending`, `.isSuccess`.

---

## 5. Componente `PasswordInput` — `src/features/auth/components/password-input.tsx`

Input de contraseña reutilizable con toggle visual show/hide.

### Props

```tsx
interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string   // mensaje de error (renderizado como role="alert")
}
```

### Implementación clave

- `forwardRef<HTMLInputElement, PasswordInputProps>` — compatible con `register()` de RHF
- Estado local `useState(false)` para show/hide — no necesita estado externo
- Botón toggle: `type="button"` (evita submit del form), `aria-label` dinámico ("Mostrar/Ocultar contraseña")
- El `error` se renderiza en un `<p role="alert">` para accesibilidad

---

## 6. Componente `PasswordStrength` — `src/features/auth/components/password-strength.tsx`

Indicador visual de fortaleza con 3 barras de colores y label de texto.

### Función `getPasswordStrength`

```
score 0 → password vacía (componente retorna null)
score 1 → Débil   (rojo)    — cualquier string no vacío sin los otros criterios
score 2 → Media   (amarillo) — longitud ≥8 + (mayúscula OR número)
score 3 → Fuerte  (verde)   — longitud ≥8 + mayúscula + número
```

> **Detalle importante:** `(score || 1)` garantiza que cualquier password no vacía sea al menos "Débil" — evita el caso de password corta sin score visual.

### Criterios de score

| Criterio | Puntos |
|---|---|
| `password.length >= 8` | +1 |
| `/[A-Z]/` | +1 |
| `/[0-9]/` | +1 |

### Accesibilidad

- Contenedor con `aria-live="polite"` — anuncia cambios a lectores de pantalla
- Las 3 barras agrupadas en un `div role="img"` con `aria-label` dinámico ("Fortaleza de contraseña: Fuerte")

---

## 7. Formularios

### `LoginForm` — campos y comportamiento

| Campo | Tipo | Validación |
|---|---|---|
| Email | `email` | Zod `z.email()` |
| Contraseña | `PasswordInput` | `min(1)` |

- **Idle** → form con campos + botón "Iniciar sesión"
- **isPending** → botón deshabilitado con spinner SVG + "Iniciando sesión…"
- **isSuccess** → sustituye form con mensaje: "Próximamente disponible. ¡Registrate para el early access!" + link a `/#early-access`

### `RegisterForm` — campos y comportamiento

| Campo | Tipo | Validación |
|---|---|---|
| Nombre completo | `text` | `min(2)` |
| Email | `email` | Zod `z.email()` |
| Contraseña | `PasswordInput` + `PasswordStrength` | `min(8)` + `.refine` uppercase + number |
| Nombre del estudio | `text` | `min(2)` |
| Acepto términos | `checkbox` | `.refine(v => v === true)` |

- **Idle** → form completo + botón "Crear mi estudio"
- **isPending** → botón deshabilitado con spinner SVG + "Creando estudio…"
- **isSuccess** → sustituye form con: "¡Gracias! Te contactaremos pronto."

> El `PasswordStrength` lee el valor del campo password vía `watch('password', '')` de RHF, sin estado local extra.

---

## 8. Páginas — Layout centrado

Ambas páginas usan el mismo patrón estructural:

```
bg-zinc-950 (pantalla completa)
  └── div max-w-md centrado
        ├── Logo (🍸 negroni) → link a /
        ├── Card (bg-zinc-900, border-zinc-800, rounded-2xl, p-8)
        │     ├── h1 + subtítulo
        │     └── <LoginForm /> o <RegisterForm />
        └── Link de navegación cruzada (/register ↔ /login)
```

### `LoginPage` (`/login`)

- Título: "Bienvenido de vuelta"
- Subtítulo: "Ingresá a tu panel de Negroni"
- Link adicional: "¿Olvidaste tu contraseña?" → `alert('Próximamente')` (Fase 0)
- Footer: "¿No tenés cuenta? **Registrá tu estudio**" → `/register`

### `RegisterPage` (`/register`)

- Título: "Creá tu estudio en Negroni"
- Subtítulo: "Empezá a gestionar tu estudio de tatuaje hoy"
- Footer: "¿Ya tenés cuenta? **Iniciar sesión**" → `/login`

---

## 9. Helper de test — `src/test/render-with-providers.tsx`

Creado para esta US — las páginas de auth requieren `MemoryRouter` (react-router) además del `QueryClientProvider` ya existente en `render-with-query.tsx`.

```tsx
export function renderWithProviders(
  ui: ReactElement,
  { route = '/', ...options }: RenderWithProvidersOptions = {},
) {
  // crea un QueryClient fresco por test (sin estado compartido entre tests)
  // envuelve con MemoryRouter initialEntries={[route]}
}
```

> `render-with-query.tsx` sigue en uso para tests de secciones de landing que no necesitan routing.

---

## 10. Criterios de Verificación (DoD técnico)

- [x] `loginSchema` y `registerSchema` exportados con tipos inferidos
- [x] `useAuth()` encapsula ambas mutaciones — componentes no llaman `useMutation` directamente
- [x] `PasswordInput` compatible con `register()` de RHF via `forwardRef`
- [x] `PasswordStrength` retorna `null` cuando password está vacía
- [x] Cualquier password no vacía muestra mínimo "Débil"
- [x] `LoginForm` y `RegisterForm` muestran errores de validación bajo cada campo
- [x] Estados idle / loading / success correctos en ambos formularios
- [x] `LoginPage` y `RegisterPage` no renderizan `<Navbar>` (via `AuthLayout` en `App.tsx`)
- [x] Helper `render-with-providers` con `MemoryRouter` + `QueryClient` fresco por test
- [x] 62 tests nuevos en verde (380 totales)
- [x] Sin errores de TypeScript (`strict: true`)
