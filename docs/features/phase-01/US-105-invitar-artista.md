# US-105 — Invitar Artista al Estudio

> **Fase:** 1 — Setup & Fundaciones  
> **Disciplinas:** Backend · Frontend · UX Writing  
> **Estimación:** 7 puntos (BE: 3 · FE: 3 · UX: 1)  
> **Prioridad:** 🟠 Alta  
> **Depende de:** US-101 (axios + auth store), US-103 (AppLayout + ruta artistas)

---

## Historia

**Como** founder de un estudio,  
**quiero** invitar a un artista por email indicando su porcentaje de comisión,  
**para que** pueda unirse al equipo del estudio y gestionar su agenda desde la plataforma.

---

## Criterios de Aceptación

1. El founder puede abrir un modal de invitación desde la página de artistas.
2. El formulario acepta un email y un porcentaje de comisión (0–100).
3. Si el email **no está registrado** en Negroni → se muestra un mensaje de error específico (no enumeración genérica).
4. Si el artista **ya tiene una membresía activa o pendiente** en este estudio → error 409 con mensaje claro.
5. Si la invitación es exitosa → se crea una `StudioMembership` con `status: 'pending'` y se encola un email de notificación.
6. El founder ve al artista invitado en la lista con badge "Pendiente" sin recargar la página.
7. El campo de comisión tiene un mensaje de ayuda visible que explica qué significa ese porcentaje.

> **Simplificación Phase 1:** el artista invitado debe tener una cuenta preexistente en Negroni.  
> El flujo de invitación sin cuenta registrada (pre-registration token) queda para **Fase 2**.

---

## Tareas — Backend

### Use Case

- [ ] Crear `InviteArtistUseCase` en `application/artists/use-cases/invite-artist.use-case.ts`
  - Input: `{ studioId: string; email: string; commissionPct: number; invitedById: string }`
  - Buscar usuario por email vía `FindUserByEmailUseCase` o inyectando `USER_REPOSITORY`
  - Si no existe → lanzar `UserNotFoundException` (404)
  - Consultar membresías existentes para `(userId, studioId)` — si `status` es `active` o `pending` → lanzar `ConflictException` con código `ALREADY_MEMBER`
  - Crear `StudioMembership` con `role: StudioRole.ARTIST`, `status: 'pending'`, `commissionPct`, `invitedById`
  - Encolar `NotificationJob.SEND_INVITATION` vía `NotificationsService` con payload `{ email, studioId, invitedById }`
  - Devolver la membresía creada

### Infraestructura de membresías

- [ ] Evaluar si `StudiosRepository` / `StudiosService` puede resolver la consulta de membresías por `(userId, studioId)`. Si no: crear `STUDIO_MEMBERSHIP_REPOSITORY` port + `MikroOrmStudioMembershipRepository` en `infrastructure/studios/persistence/`
- [ ] Registrar el repository binding en `PersistenceModule` si se crea (provider + export)

### Controlador

- [ ] Agregar endpoint en `ArtistsController`:
  ```ts
  @Post('invite')
  @UseGuards(JwtGuard, RolesGuard, StudioContextGuard)
  @Roles(StudioRole.FOUNDER)
  invite(
    @Param('studioId') studioId: string,
    @Body() dto: InviteArtistDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.inviteArtistUseCase.execute({
      studioId,
      email: dto.email,
      commissionPct: dto.commissionPct,
      invitedById: user.sub,
    });
  }
  ```
- [ ] Inyectar `InviteArtistUseCase` en el constructor del controlador

### Módulos

- [ ] Registrar `InviteArtistUseCase` en `ApplicationModule` (providers)
- [ ] Inyectar `InviteArtistUseCase` en `InfrastructureModule` vía `ArtistsController`

### Notificaciones

- [ ] Implementar handler para `NotificationJob.SEND_INVITATION` en `NotificationsProcessor`:
  - Usar el proveedor de email configurado (Resend / SMTP)
  - Template básico: asunto + nombre del estudio + CTA "Ir a Negroni"
  - Logging en caso de error de envío (no fallar el flujo principal)

### Testing

- [ ] Test de integración `InviteArtistUseCase`:
  - ✅ Invitar usuario existente → crea membresía `pending`
  - ✅ Invitar email no registrado → `UserNotFoundException`
  - ✅ Invitar artista ya con membresía `active` → `ConflictException (ALREADY_MEMBER)`
  - ✅ Invitar artista ya con membresía `pending` → `ConflictException (ALREADY_MEMBER)`

---

## Contrato de API

```
POST /api/v1/studios/:studioId/artists/invite
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "email": "tattooist@example.com",
  "commissionPct": 30
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "studioId": "uuid",
    "role": "artist",
    "status": "pending",
    "commissionPct": 30,
    "invitedById": "uuid",
    "createdAt": "2026-03-08T12:00:00Z"
  }
}

→ 404 Not Found
{ "error": "USER_NOT_FOUND", "message": "No existe ningún usuario con ese email registrado en Negroni." }

→ 409 Conflict
{ "error": "ALREADY_MEMBER", "message": "Este artista ya tiene una membresía activa o pendiente en este estudio." }

→ 403 Forbidden
Solo founders pueden invitar artistas.
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/artists/
├── components/
│   └── invite-artist-modal.tsx   ← modal con formulario de invitación
├── hooks/
│   └── use-invite-artist.ts      ← useMutation React Query
└── schemas.ts                    ← Zod: inviteArtistSchema
```

### Schemas

- [ ] `features/artists/schemas.ts`:
  ```ts
  export const inviteArtistSchema = z.object({
    email: z.string().email('Ingresá un email válido'),
    commissionPct: z
      .number({ invalid_type_error: 'Ingresá un número entre 0 y 100' })
      .min(0, 'Mínimo 0%')
      .max(100, 'Máximo 100%'),
  });
  export type InviteArtistFormData = z.infer<typeof inviteArtistSchema>;
  ```

### Hook

- [ ] `features/artists/hooks/use-invite-artist.ts`:
  - `useMutation` que hace `POST /studios/:studioId/artists/invite`
  - En `onSuccess`: invalidar query `['artists', studioId]` + cerrar modal + toast "Invitación enviada"
  - En `onError`: mapear errores de la API:
    - `USER_NOT_FOUND` → mensaje específico en el campo email
    - `ALREADY_MEMBER` → mensaje específico en el campo email
    - `429` → "Demasiados intentos, esperá unos minutos"

### Componente modal

- [ ] `features/artists/components/invite-artist-modal.tsx`:
  - Props: `{ isOpen: boolean; onClose: () => void; studioId: string }`
  - React Hook Form + `zodResolver(inviteArtistSchema)`
  - Campo email (`type="email"`, autofocus al abrir)
  - Campo comisión (`type="number"`, `min={0}`, `max={100}`, hint de ayuda visible)
  - Botón "Enviar invitación" con estado de carga (`Spinner` mientras se ejecuta)
  - Al hacer submit exitoso: cerrar modal y limpiar formulario
  - Escapar con `Esc` o click fuera cierra el modal

### Integración en la página

- [ ] El botón "Invitar artista" de `ArtistsPage` (US-106) abre este modal
- [ ] Pasar `studioId` desde el store o desde los params de la ruta

---

## Tareas — UX Writing

### Modal de invitación

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Título | "Agregar artista" | "Invitar artista al estudio" |
| Descripción | "Completá el formulario para invitar a un colaborador a tu estudio." | "Ingresá el email del artista y el porcentaje de comisión que acordaron. Le vamos a enviar un aviso por email." |
| Label email | "Email" | "Email del artista" |
| Label comisión | "Comisión (%)" | "Comisión sobre turnos" |
| Hint comisión | "Ingresá el porcentaje." | "El porcentaje que el artista recibe de cada turno cobrado. Por ejemplo: 70 significa que el artista se queda con el 70% y el estudio con el 30%." |
| CTA principal | "Crear" / "Agregar" | "Enviar invitación" |
| CTA cancelar | "Cerrar" | "Cancelar" |

### Mensajes de error

| Código | ❌ No usar | ✅ Usar |
|---|---|---|
| `USER_NOT_FOUND` | "Error 404. Usuario no encontrado." | "No encontramos ninguna cuenta con ese email. El artista tiene que registrarse en Negroni primero." |
| `ALREADY_MEMBER` | "Conflict. El usuario ya existe en el sistema." | "Este artista ya está en tu equipo o tiene una invitación pendiente." |
| `429` | "Too many requests." | "Enviaste demasiadas invitaciones en poco tiempo. Esperá unos minutos." |
| Genérico | "Error inesperado." | "Ocurrió un problema al enviar la invitación. Intentalo de nuevo." |

### Toast de éxito

| ❌ No usar | ✅ Usar |
|---|---|
| "Success!" | "¡Invitación enviada! El artista va a ver la notificación en su email." |

### Email de invitación (contenido para el template del backend)

- **Asunto:** `Te invitaron a sumarte a [Nombre del Estudio] en Negroni`
- **Cuerpo:** El founder `[Nombre Founder]` te invitó a unirte a `[Nombre Estudio]`. Ingresá a Negroni para aceptar la invitación.
- **CTA:** "Ir a Negroni" → `https://negroni.app/login`

---

## Notas técnicas

- El `studioId` se obtiene de `useAuthStore().user.studioId` — disponible después de US-101.
- La ruta del endpoint sigue la convención multi-tenant: `/studios/:studioId/artists/invite`.
- El guard `RolesGuard` debe recibir el rol desde el JWT payload — verificar que `JwtStrategy` incluya `role` en el payload.
- El `commissionPct` se almacena como `decimal` en la DB — evitar errores de redondeo de float en el DTO (usar `@IsInt()` si se decide solo enteros, o `@IsNumber({ maxDecimalPlaces: 2 })`).

---

## Definición de Terminado (DoD)

- [ ] Endpoint `POST invite` responde correctamente para los 3 escenarios del AC
- [ ] `NotificationsProcessor` loguea el job `SEND_INVITATION` sin crash
- [ ] `InviteArtistModal` se puede abrir, completar y enviar desde el navegador
- [ ] Los errores de API muestran el mensaje de UX Writing (no mensajes técnicos)
- [ ] El artista invitado aparece en la lista con badge "Pendiente" sin recargar
- [ ] El modal se cierra y limpia tras el éxito
- [ ] Tests de `InviteArtistUseCase` pasan en CI
