# US-006 — Auth Pages: Login & Sign Up

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Autenticación  
**Prioridad:** 🔴 Crítica  
**Estimación:** 5 puntos  

---

## Historia de Usuario

> **Como** founder o artista con cuenta en Negroni,  
> **quiero** poder iniciar sesión o registrarme en la plataforma,  
> **para** acceder al panel de gestión de mi estudio.

---

## Contexto

En Fase 0 el backend aún no está operativo, pero las páginas de auth deben existir en el frontend con su UI completa y validaciones. Pueden apuntar a un endpoint mock o simplemente mostrar el formulario validado sin submit real. En Fase 1 se conectarán al backend NestJS con JWT.

Hay dos rutas distintas:
- `/login` — Para usuarios con cuenta existente
- `/register` — Para el **Founder** que crea un nuevo estudio en Negroni

El flujo de Artistas (invitación por email) pertenece a Fase 1 y NO está en scope de esta historia.

---

## Criterios de Aceptación

### Página de Login (`/login`)

- [ ] Título: "Bienvenido de vuelta"
- [ ] Subtítulo: "Ingresá a tu panel de Negroni"
- [ ] Campos:
  - **Email** (obligatorio)
  - **Contraseña** (obligatorio, con toggle show/hide)
- [ ] Link: "¿Olvidaste tu contraseña?" → placeholder, puede mostrar "Próximamente" en Fase 0
- [ ] Link al pie: "¿No tenés cuenta? **Registrá tu estudio**" → `/register`
- [ ] Botón: **"Iniciar sesión"**
- [ ] En Fase 0: al hacer submit muestra un toast/mensaje "Próximamente disponible. ¡Registrate para el early access!"
- [ ] Logo de Negroni visible en la parte superior de la card

### Página de Sign Up (`/register`)

- [ ] Título: "Creá tu estudio en Negroni"
- [ ] Subtítulo: "Empezá a gestionar tu estudio de tatuaje hoy"
- [ ] Campos:
  - **Nombre completo** (obligatorio)
  - **Email** (obligatorio)
  - **Contraseña** (obligatorio, con toggle show/hide, indicador de fortaleza)
  - **Nombre del estudio** (obligatorio)
- [ ] Checkbox: "Acepto los [Términos y condiciones] y la [Política de privacidad]" (obligatorio)
- [ ] Botón: **"Crear cuenta gratuita"**
- [ ] Link al pie: "¿Ya tenés cuenta? **Iniciar sesión**" → `/login`
- [ ] En Fase 0: al hacer submit redirige a una página de confirmación o muestra mensaje "¡Gracias! Te contactaremos pronto."

### General (ambas páginas)

- [ ] Layout centrado, card de formulario sobre fondo oscuro
- [ ] Logo de Negroni en la parte superior
- [ ] Validación en tiempo real con mensajes de error bajo cada campo
- [ ] Estado de carga en el botón de submit
- [ ] Responsive: optimizado para mobile y desktop

---

## Validaciones

```ts
// Login
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
})

// Register
const registerSchema = z.object({
  fullName: z.string().min(2, 'Ingresá tu nombre completo'),
  email: z.string().email('Email inválido'),
  password: z.string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Debe tener al menos una mayúscula')
    .regex(/[0-9]/, 'Debe tener al menos un número'),
  studioName: z.string().min(2, 'Ingresá el nombre de tu estudio'),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Debés aceptar los términos' }) }),
})
```

---

## Notas Técnicas

- Páginas: `site/src/pages/login-page.tsx` y `site/src/pages/register-page.tsx`
- Formularios: `site/src/features/auth/login-form.tsx` y `site/src/features/auth/register-form.tsx`
- Usar **React Hook Form** + **Zod** para validaciones
- Las rutas se registran en el router principal (`App.tsx`)
- En Fase 1: conectar a `POST /api/v1/auth/login` y `POST /api/v1/auth/register`
- Token JWT se guardará en Zustand store: `site/src/store/auth.store.ts`

---

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| `/login` | `LoginPage` | Formulario de inicio de sesión |
| `/register` | `RegisterPage` | Formulario de registro de nuevo estudio |

---

## Dependencias

- US-008 (Footer) — los links a Términos y Privacidad deben existir para el checkbox del registro
- Fase 1: backend NestJS con endpoint de auth

---

## Definition of Done

- [ ] Ambas páginas renderizan correctamente en `/login` y `/register`
- [ ] Validaciones funcionando con mensajes de error
- [ ] Toggle show/hide de contraseña implementado
- [ ] Links entre login y register funcionando
- [ ] Responsive validado en mobile (375px) y desktop (1280px+)
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
