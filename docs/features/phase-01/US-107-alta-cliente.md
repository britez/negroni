# US-107 — Alta de Cliente en el Estudio

> **Fase:** 1 — Setup & Fundaciones  
> **Disciplinas:** Backend · Frontend · UX Writing  
> **Estimación:** 7 puntos (BE: 2 · FE: 4 · UX: 1)  
> **Prioridad:** 🔴 Crítica  
> **Depende de:** US-103 (AppLayout + ruta /clientes), US-101 (auth store)  
> **Habilita:** US-108 (deal potencial requiere cliente existente)

---

## Historia

**Como** founder o artista del estudio,  
**quiero** registrar un nuevo cliente ingresando sus datos de contacto básicos  
**para** tener una ficha desde la cual gestionar su historial de trabajos, sin obligar al cliente a tener una cuenta en Negroni.

---

## Contexto de Producto — Killer Feature

> ⚡ **Diferenciador clave:** un cliente puede existir en el sistema de dos formas:
>
> 1. **Cliente anónimo** — solo nombre y teléfono/email opcionales. El artista lo crea. El cliente no tiene cuenta en Negroni todavía.
> 2. **Cliente vinculado** — si el email del cliente coincide con una cuenta de usuario de Negroni, la ficha queda enlazada. El cliente puede entonces iniciar sesión y ver el ciclo de vida de sus trabajos (portal del cliente — **Fase 3**).
>
> En esta US se establece el modelo y la lógica de vinculación. La vista del portal del cliente es Fase 3.

---

## Criterios de Aceptación

1. Founder y artistas pueden crear un cliente desde el panel con solo `fullName` obligatorio.
2. `email` y `phone` son opcionales — un cliente puede ser completamente anónimo.
3. Si se ingresa un `email` que coincide con una cuenta de usuario de Negroni (`User.email`), la ficha queda vinculada automáticamente (`linkedUserId` poblado).
4. No puede existir más de un cliente con el mismo email dentro del mismo estudio (validación 409).
5. El listado de clientes muestra: avatar/iniciales, nombre, teléfono, email, etiquetas y fecha de alta.
6. El buscador filtra clientes por nombre o email en tiempo real (client-side sobre los datos ya cargados).
7. Si no hay clientes, se muestra un estado vacío con CTA "Registrar primer cliente".
8. El artista solo puede ver clientes que él creó. El founder ve todos los clientes del estudio.

---

## Tareas — Backend

### Modelo de dominio

- [x] Agregar campo `linkedUserId: string | undefined` a la entidad `Client` en `domain/clients/client.entity.ts`:
  ```ts
  export class Client extends DomainEntity {
    constructor(
      id: string,
      public studioId: string,
      public fullName: string,
      public email: string | undefined,
      public phone: string | undefined,
      public medicalNotes: string | undefined,
      public tags: string[],
      public linkedUserId: string | undefined,  // ← nuevo
      public createdByUserId: string,           // ← nuevo: quién creó el cliente
      createdAt: Date,
      updatedAt: Date,
    ) { ... }
  }
  ```

- [x] Agregar columna `linked_user_id` (nullable, FK → users) y `created_by_user_id` (FK → users) en `ClientOrmEntity`
- [x] Generar y aplicar migración `Migration20260308000000`: unicidad per-studio + backfill `created_by_user_id`

### Use Case — CreateClient

- [x] Actualizar `CreateClientUseCase`:
  - Input agrega: `createdByUserId: string`
  - Si `email` presente → buscar `User` por email vía `USER_REPOSITORY`
  - Si existe → poblar `linkedUserId = user.id`
  - Si no existe → `linkedUserId = undefined` (cliente anónimo, sin error)
  - Verificar unicidad de email dentro del mismo `studioId` → 409 `ClientEmailConflictException`

- [x] Crear `ClientEmailConflictException` en `domain/clients/client.exceptions.ts`:
  ```ts
  export class ClientEmailConflictException extends ConflictException {
    constructor(email: string) {
      super({
        error: 'CLIENT_EMAIL_CONFLICT',
        message: `Ya existe un cliente con el email "${email}" en este estudio.`,
        email,
      });
    }
  }
  ```

### Use Case — FindClientsByStudio (enriquecer)

- [x] Actualizar `FindClientsByStudioUseCase`:
  - Input: `{ studioId, requesterId }` — **el rol NO se recibe como parámetro**
  - Inyecta `STUDIO_MEMBERSHIP_REPOSITORY` y resuelve el rol desde la DB (`findByUserAndStudio`)
  - Si la membresía no existe → `ForbiddenException` (defensa contra bypass de guard)
  - Si `role === ARTIST` → filtrar solo clientes donde `createdByUserId === requesterId`
  - Si `role === FOUNDER` → devolver todos los clientes del studio (nunca cross-studio)
  - **Motivación SOLID:** el rol es fuente de verdad en DB, no en el JWT; el caller no puede mentir sobre su rol

### Controlador

- [x] Actualizar `ClientsController.create()` para pasar `createdByUserId: user.sub` desde `@CurrentUser()`
- [x] Actualizar `ClientsController.findAll()` para pasar solo `{ studioId, requesterId }` — sin `requesterRole`
- [x] `CreateClientDto` no expone `createdByUserId` en el body — viene del JWT vía `@CurrentUser()`

### Repository port

- [x] Agregar método a `IClientRepository`:
  ```ts
  findByEmailAndStudio(email: string, studioId: string): Promise<Client | null>
  ```

### Testing

- [x] `CreateClientUseCase` — 11 tests (`create-client.use-case.spec.ts`):
  - ✅ TC-1: Cliente anónimo (sin email) → se crea sin `linkedUserId`, sin llamadas a USER_REPOSITORY
  - ✅ TC-2: Email de usuario existente en Negroni → `linkedUserId` poblado automáticamente
  - ✅ TC-2: Email de usuario no registrado → se crea sin `linkedUserId` (no es error)
  - ✅ TC-3: Email duplicado en el estudio → `ClientEmailConflictException` 409 con `email` y mensaje interpolado
  - ✅ TC-4: Mismo email en distinto estudio → permitido (unicidad es per-studio)
- [x] `FindClientsByStudioUseCase` — 10 tests (`find-clients-by-studio.use-case.spec.ts`):
  - ✅ TC-1: Founder ve todos los clientes del estudio, resuelve rol desde membresía (no desde JWT)
  - ✅ TC-2: Artista solo ve los clientes que él creó
  - ✅ TC-3: Estudio vacío → lista vacía para founder y artista
  - ✅ TC-4: Membresía no encontrada → `ForbiddenException` (defensa contra bypass de guard)

**Total: 73 tests unitarios + 12 e2e = 85 tests passing. Cobertura ≥80% en domain/clients y use cases testeados.**

---

## Contrato de API

```
POST /api/v1/studios/:studioId/clients
Authorization: Bearer <accessToken>

Body (solo fullName obligatorio):
{
  "fullName": "Valentina Gómez",
  "email": "vale@gmail.com",     // opcional
  "phone": "+5491112345678",     // opcional
  "medicalNotes": "Alérgica a la nickel",  // opcional
  "tags": ["nuevo"]             // opcional
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "fullName": "Valentina Gómez",
    "email": "vale@gmail.com",
    "phone": "+5491112345678",
    "medicalNotes": "Alérgica a la nickel",
    "tags": ["nuevo"],
    "linkedUserId": "uuid-si-tiene-cuenta",  // null si anónimo
    "createdByUserId": "uuid-del-artista",
    "createdAt": "2026-03-08T12:00:00Z"
  }
}

→ 409 Conflict
{
  "error": "CLIENT_EMAIL_CONFLICT",
  "message": "Ya existe un cliente con el email \"vale@gmail.com\" en este estudio.",
  "email": "vale@gmail.com"
}
```

```
GET /api/v1/studios/:studioId/clients
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": [
    {
      "id": "uuid",
      "fullName": "Valentina Gómez",
      "email": "vale@gmail.com",
      "phone": "+5491112345678",
      "tags": ["nuevo"],
      "linkedUserId": null,
      "createdAt": "2026-03-08T12:00:00Z"
    }
  ]
}
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/clients/
├── components/
│   ├── client-card.tsx              ← card de cliente en el listado
│   ├── client-form.tsx              ← formulario compartido (crear / editar en Fase 2)
│   ├── clients-empty-state.tsx      ← estado vacío con CTA
│   └── linked-account-badge.tsx     ← badge "Cuenta Negroni vinculada"
├── hooks/
│   ├── use-clients.ts               ← useQuery: GET /studios/:studioId/clients
│   └── use-create-client.ts         ← useMutation: POST
└── schemas.ts                       ← Zod: createClientSchema
```

### Tipos

- [ ] Crear `site/src/types/client.ts`:
  ```ts
  export interface Client {
    id: string;
    studioId: string;
    fullName: string;
    email: string | undefined;
    phone: string | undefined;
    medicalNotes: string | undefined;
    tags: string[];
    linkedUserId: string | undefined;
    createdByUserId: string;
    createdAt: string;
  }
  ```

### Schema de validación

- [ ] `features/clients/schemas.ts`:
  ```ts
  export const createClientSchema = z.object({
    fullName: z.string().min(2, 'Ingresá al menos 2 caracteres'),
    email: z.string().email('Email inválido').optional().or(z.literal('')),
    phone: z.string().optional(),
    medicalNotes: z.string().optional(),
    tags: z.array(z.string()).optional(),
  });
  ```

### Hooks

- [ ] `use-clients.ts`:
  - `useQuery({ queryKey: ['clients', studioId], ... })`
  - Filtro client-side por nombre/email (`searchTerm` como parámetro local)

- [ ] `use-create-client.ts`:
  - `useMutation` → POST `/studios/:studioId/clients`
  - `onSuccess`: invalidar `['clients', studioId]` + cerrar modal + toast "Cliente registrado"
  - `onError`: mapear `CLIENT_EMAIL_CONFLICT` al campo email

### Componentes

- [ ] `client-card.tsx`:
  - Props: `{ client: Client }`
  - Muestra: `UserAvatar` con iniciales, nombre, email/teléfono, chips de tags, `LinkedAccountBadge` si `linkedUserId` presente
  - Al hacer click: navega a `/clientes/:id` (ficha — Fase 2, por ahora no hacer nada o `disabled`)

- [ ] `linked-account-badge.tsx`:
  - Badge pequeño "Cuenta Negroni" con ícono de checkmark
  - Visible solo cuando `linkedUserId !== null`
  - Tooltip (hover): "Este cliente tiene una cuenta activa en Negroni"

- [ ] `clients-empty-state.tsx`:
  - Ícono + "Todavía no registraste ningún cliente" + CTA "Registrar el primer cliente"

- [ ] `client-form.tsx`:
  - React Hook Form + `zodResolver(createClientSchema)`
  - Campos: `fullName` (obligatorio), `email`, `phone`, `medicalNotes`, `tags` (chips libres — Fase 2)
  - Mostrar hint bajo el campo email: "Si tiene cuenta en Negroni, su historial quedará vinculado automáticamente."

  > **Nota UX Writing:** usar "historial" (no "ficha"). Para el usuario la ficha es la pantalla, el historial es el valor real. Texto alineado con la tabla de la sección UX Writing.

### Página y ruta

- [ ] `site/src/pages/clients-page.tsx`:
  - Header: título "Clientes" + botón "Registrar cliente" (abre modal con `ClientForm`)
  - Buscador por nombre/email (input controlado → filtra `useClients`)
  - Grid de `ClientCard` o `ClientsEmptyState`
  - Estado de carga: `Spinner` o skeleton

- [ ] Agregar ruta en `App.tsx`:
  ```tsx
  { path: '/clientes', element: <ClientsPage /> }
  ```

- [ ] Actualizar `utils/nav-items.ts` — habilitar Clientes: `available: true`

---

## Tareas — UX Writing

### Formulario de alta de cliente

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Título del modal | "Nuevo cliente" | "Registrar cliente" |
| Label fullName | "Nombre completo" | "Nombre del cliente" |
| Label email | "Email" | "Email (opcional)" |
| Hint email | — | "Si tiene cuenta en Negroni, su historial quedará vinculado automáticamente." |
| Label phone | "Teléfono" | "Teléfono (opcional)" |
| Label medicalNotes | "Notas médicas" | "Notas de salud relevantes" |
| Hint medicalNotes | — | "Alergias, condiciones de piel, medicación. Solo el equipo del estudio puede verlas." |
| CTA crear | "Guardar" / "Crear" | "Registrar cliente" |
| CTA cancelar | "Cerrar" | "Cancelar" |

### Mensajes de error y feedback

| Situación | ✅ Usar |
|---|---|
| Email ya registrado en el estudio | "Ya hay un cliente con ese email en tu estudio." |
| Toast de éxito | "Cliente registrado correctamente." | "Cliente registrado." |

  > **Nota UX Writing:** "correctamente" es redundante en un toast de éxito — si se muestra, el usuario ya sabe que salió bien. Menos es más.
| Badge de cuenta vinculada | "Cuenta Negroni vinculada" |
| Tooltip badge vinculado | "Este cliente tiene una cuenta activa en Negroni. Podrá ver el estado de sus trabajos cuando lancemos el portal de clientes." |

---

## Notas técnicas

- El campo `tags` en Phase 1 se maneja como un array de strings fijos (`['nuevo', 'recurrente', 'vip']`). La UI puede ser checkboxes o chips predefinidos. Tags personalizados quedan para Fase 2.
- `linkedUserId` es solo informativo en Phase 1 — no cambia permisos ni acceso. El portal del cliente es **Fase 3**.
- La búsqueda de clientes es **client-side** en Phase 1 (no paginación). Con > 200 clientes se deberá pasar a server-side en Fase 2.
- `UserAvatar` ya existe en `components/shared/` (US-103) — reutilizar.

---

## Definición de Terminado (DoD)

- [x] `POST /clients` crea cliente anónimo (solo nombre) y cliente con email
- [x] `POST /clients` vincula `linkedUserId` automáticamente si el email existe en Negroni
- [x] `POST /clients` retorna 409 con email interpolado en mensaje ante email duplicado en el mismo estudio
- [x] `GET /clients` filtra por rol: artista ve solo sus clientes, founder ve todos
- [x] El rol se resuelve desde `studio_membership` en DB, no desde el JWT
- [x] Tests unitarios pasan en CI (73 passing)
- [x] Tests e2e pasan en CI (12 passing)
- [x] Validado con curl en entorno local
- [x] La ruta `/clientes` es accesible desde el sidebar
- [x] `ClientForm` se puede completar y enviar desde el navegador
- [x] El badge "Cuenta Negroni vinculada" es visible en la card cuando aplica
- [x] El buscador filtra en tiempo real
- [x] El estado vacío tiene CTA funcional
