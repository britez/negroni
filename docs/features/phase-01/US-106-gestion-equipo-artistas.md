# US-106 — Listado y Gestión del Equipo de Artistas

> **Fase:** 1 — Setup & Fundaciones  
> **Disciplinas:** Backend · Frontend  
> **Estimación:** 6 puntos (BE: 3 · FE: 3)  
> **Prioridad:** 🟠 Alta  
> **Depende de:** US-103 (AppLayout + ruta), US-105 (invite para tener datos reales que listar)

---

## Historia

**Como** founder de un estudio,  
**quiero** ver la lista completa de artistas del equipo con su estado de membresía  
**y poder** suspender o reactivar su acceso,  
**para** mantener el control sobre quién puede operar en la plataforma.

---

## Criterios de Aceptación

1. El founder ve una página `/artistas` dentro del panel autenticado.
2. Cada artista muestra: avatar/iniciales, nombre completo, email, estilos, comisión y estado de membresía.
3. Los estados posibles son: **Pendiente**, **Activo**, **Suspendido** — con colores diferenciados.
4. El founder puede **suspender** un artista activo desde un menú de acciones.
5. El founder puede **reactivar** un artista suspendido desde un menú de acciones.
6. Un artista suspendido es bloqueado por `StudioContextGuard` al intentar acceder al panel.
7. El founder **no puede** suspender a sí mismo ni a otro founder.
8. Si no hay artistas en el estudio, se muestra un estado vacío con CTA para invitar al primero.
9. Las acciones de suspender/reactivar actualizan la lista sin recargar la página.

---

## Tareas — Backend

### Enriquecer la consulta de listado

El endpoint actual `GET /studios/:studioId/artists` devuelve solo `ArtistProfile` (sin datos de usuario ni membresía). Hay que devolver una vista compuesta para el panel.

- [ ] Definir el tipo de respuesta enriquecida:
  ```ts
  // application/artists/use-cases/find-artists-by-studio.use-case.ts
  export interface ArtistWithMembershipView {
    id: string;            // ArtistProfile.id
    userId: string;
    studioId: string;
    fullName: string;      // User.fullName
    email: string;         // User.email
    bio: string | undefined;
    styles: string[];
    avatarUrl: string | undefined;
    isAvailable: boolean;
    membership: {
      id: string;          // StudioMembership.id
      status: MembershipStatus;
      commissionPct: number | undefined;
      role: StudioRole;
    };
  }
  ```
- [ ] Actualizar `IArtistProfileRepository` port para agregar método:
  ```ts
  findByStudioWithMembership(studioId: string): Promise<ArtistWithMembershipView[]>
  ```
- [ ] Implementar el método en `MikroOrmArtistProfileRepository` (join con `user` y `studio_membership` por `studioId`)
- [ ] Actualizar `FindArtistsByStudioUseCase` para usar el nuevo método y devolver `ArtistWithMembershipView[]`

### Gestión de estado de membresía

- [ ] Crear `UpdateMembershipStatusUseCase` en `application/artists/use-cases/update-membership-status.use-case.ts`
  - Input: `{ membershipId: string; studioId: string; requesterId: string; newStatus: 'active' | 'suspended' }`
  - Buscar la membresía por `membershipId` y validar que pertenece al `studioId`
  - Validar que el requester no se esté modificando a sí mismo → `BadRequestException`
  - Validar que el target no sea `StudioRole.FOUNDER` → `ForbiddenException`
  - Actualizar `status` en la membresía
  - Devolver la membresía actualizada

- [ ] Agregar método al port / repositorio de membresías:
  ```ts
  findMembershipById(id: string): Promise<StudioMembership | null>
  updateMembershipStatus(id: string, status: MembershipStatus): Promise<StudioMembership>
  ```
  > Si en US-105 se creó `STUDIO_MEMBERSHIP_REPOSITORY`, extender ese mismo port aquí.

### Controlador

- [ ] Agregar endpoint en `ArtistsController`:
  ```ts
  @Patch(':membershipId/status')
  @UseGuards(JwtGuard, RolesGuard, StudioContextGuard)
  @Roles(StudioRole.FOUNDER)
  updateMembershipStatus(
    @Param('studioId') studioId: string,
    @Param('membershipId') membershipId: string,
    @Body() dto: UpdateMembershipStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.updateMembershipStatusUseCase.execute({
      membershipId,
      studioId,
      requesterId: user.sub,
      newStatus: dto.status,
    });
  }
  ```
- [ ] Crear `UpdateMembershipStatusDto` en `infrastructure/artists/http/dto/update-membership-status.dto.ts`:
  ```ts
  export class UpdateMembershipStatusDto {
    @IsEnum(['active', 'suspended'])
    status!: 'active' | 'suspended';
  }
  ```
- [ ] Registrar `UpdateMembershipStatusUseCase` en `ApplicationModule`

### Testing

- [ ] Test `FindArtistsByStudioUseCase` → devuelve vista enriquecida con fullName + email + membership
- [ ] Test `UpdateMembershipStatusUseCase`:
  - ✅ Suspender artista activo → `status: 'suspended'`
  - ✅ Reactivar artista suspendido → `status: 'active'`
  - ✅ Suspender a sí mismo → `BadRequestException`
  - ✅ Suspender a un founder → `ForbiddenException`
  - ✅ membershipId de otro estudio → `NotFoundException`

---

## Contratos de API

```
GET /api/v1/studios/:studioId/artists
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": [
    {
      "id": "profile-uuid",
      "userId": "user-uuid",
      "studioId": "studio-uuid",
      "fullName": "Valentina Torres",
      "email": "vale@inkstudio.ar",
      "bio": "Especialista en blackwork y puntillismo.",
      "styles": ["blackwork", "dotwork"],
      "avatarUrl": null,
      "isAvailable": true,
      "membership": {
        "id": "membership-uuid",
        "status": "active",
        "commissionPct": 70,
        "role": "artist"
      }
    }
  ]
}
```

```
PATCH /api/v1/studios/:studioId/artists/:membershipId/status
Authorization: Bearer <accessToken>
Content-Type: application/json

Body: { "status": "suspended" }

→ 200 OK
{ "data": { "id": "membership-uuid", "status": "suspended", "updatedAt": "..." } }

→ 400 Bad Request  — intentó suspender su propia membresía
→ 403 Forbidden    — intentó modificar al founder del estudio
→ 404 Not Found    — membershipId no existe o no pertenece al studioId
```

---

## Tareas — Frontend

### Estructura de la feature (extiende lo creado en US-105)

```
site/src/features/artists/
├── components/
│   ├── invite-artist-modal.tsx        ← US-105
│   ├── artist-card.tsx                ← nuevo en US-106
│   ├── membership-status-badge.tsx    ← nuevo en US-106
│   └── artists-empty-state.tsx        ← nuevo en US-106
└── hooks/
    ├── use-invite-artist.ts           ← US-105
    ├── use-artists.ts                 ← nuevo en US-106
    └── use-update-membership.ts       ← nuevo en US-106
```

### Tipos compartidos

- [ ] Agregar a `site/src/types/` (o a `features/artists/types.ts`) el tipo:
  ```ts
  export type MembershipStatus = 'pending' | 'active' | 'suspended';

  export interface ArtistMembership {
    id: string;
    status: MembershipStatus;
    commissionPct: number | undefined;
    role: string;
  }

  export interface Artist {
    id: string;
    userId: string;
    studioId: string;
    fullName: string;
    email: string;
    bio: string | undefined;
    styles: string[];
    avatarUrl: string | undefined;
    isAvailable: boolean;
    membership: ArtistMembership;
  }
  ```

### Hooks

- [ ] `features/artists/hooks/use-artists.ts`:
  - `useQuery({ queryKey: ['artists', studioId], queryFn: () => apiClient.get(...) })`
  - Devuelve `{ artists: Artist[], isLoading, error }`

- [ ] `features/artists/hooks/use-update-membership.ts`:
  - `useMutation` → `PATCH /studios/:studioId/artists/:membershipId/status`
  - En `onSuccess`: invalidar `['artists', studioId]`
  - En `onError`: toast con mensaje de error descriptivo

### Componentes

- [ ] `features/artists/components/membership-status-badge.tsx`:
  - Props: `{ status: MembershipStatus }`
  - Colores: `pending` → amarillo/warning, `active` → verde, `suspended` → rojo/destructivo
  - Labels (español): "Pendiente", "Activo", "Suspendido"

- [ ] `features/artists/components/artist-card.tsx`:
  - Props: `{ artist: Artist; onSuspend: (membershipId: string) => void; onReactivate: (membershipId: string) => void }`
  - Muestra: `UserAvatar` (iniciales de `fullName`) + nombre + email + chips de estilos + comisión + `MembershipStatusBadge`
  - Menú de acciones (botón `⋮` o similar) con opciones contextuales:
    - Si `status === 'active'` → "Suspender acceso"
    - Si `status === 'suspended'` → "Reactivar acceso"
    - Si `status === 'pending'` → menú deshabilitado o sin acciones
  - El menú **no aparece** si el artista es el founder del estudio

- [ ] `features/artists/components/artists-empty-state.tsx`:
  - Ícono + título "Todavía no invitaste ningún artista" + descripción + CTA "Invitar artista"
  - CTA llama al `onInvite` callback (prop) para abrir `InviteArtistModal`

### Página y ruta

- [ ] `site/src/pages/artists-page.tsx`:
  - Header de la sección: título "Artistas" + botón "Invitar artista" (abre `InviteArtistModal`)
  - Grid/lista de `ArtistCard` si hay artistas, o `ArtistsEmptyState` si `artists.length === 0`
  - Estado de carga: esqueleto (o `Spinner`) mientras `isLoading`
  - Conectado a `useArtists(studioId)` y `useUpdateMembership(studioId)`

- [ ] Agregar ruta en `App.tsx` dentro del bloque protegido por `AppLayout`:
  ```tsx
  { path: '/artistas', element: <ArtistsPage /> }
  ```

- [ ] Actualizar `utils/nav-items.ts` — cambiar Artistas a `available: true`:
  ```ts
  { label: 'Artistas', href: '/artistas', icon: UsersIcon, available: true }
  ```

---

## Notas técnicas

- `UserAvatar` ya existe en `components/shared/user-avatar.tsx` (creado en US-103) — reutilizarlo en `ArtistCard`.
- El `studioId` se obtiene de `useAuthStore().user.studioId` — puede ser `null` si el usuario no tiene estudio activo; manejar ese caso con redirect o loading state.
- El menú de acciones puede implementarse con un `<details>/<summary>` o un `<div>` con estado local `isOpen` — no usar librerías externas no declaradas en `package.json`.
- Los chips de estilos son simplemente `<span>` con clase de pill de Tailwind; no hay límite de cantidad en el diseño, pero considerar truncar con `+N más` si hay más de 3.
- La suspensión **no borra** datos del artista — solo cambia `status` en `StudioMembership`. Sus turnos y clientes permanecen.

---

## Definición de Terminado (DoD)

- [ ] `GET /studios/:studioId/artists` devuelve `fullName`, `email` y `membership` en la respuesta
- [ ] `PATCH .../status` funciona para `active ↔ suspended` y bloquea modificar founders
- [ ] `StudioContextGuard` rechaza requests de artistas con `status: 'suspended'` (verificar que el guard ya chequea el status)
- [ ] La ruta `/artistas` es accesible desde el sidebar y muestra la lista correctamente
- [ ] `ArtistCard` muestra los datos del artista con el badge de estado correcto
- [ ] El empty state tiene CTA funcional que abre `InviteArtistModal`
- [ ] Suspender/reactivar desde el menú actualiza la lista sin recargar la página
- [ ] El nav item "Artistas" en el sidebar navega correctamente a `/artistas`
- [ ] Tests de los use cases pasan en CI
