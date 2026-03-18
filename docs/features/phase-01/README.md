# Fase 1 — Setup & Fundaciones

> **Objetivo:** Implementar el producto completo v1: autenticación, onboarding del estudio, gestión de artistas, CRM de clientes, deals potenciales, agenda y turnos, disponibilidad del estudio, facturación, portfolio digital, inventario de insumos y reportes MVP.
> **Público objetivo:** Equipo de desarrollo (backend, frontend) y UX Writing.
> **Hito de éxito:** Un founder puede registrarse, configurar su estudio, invitar artistas, gestionar clientes, agendar turnos, registrar pagos y ver reportes del negocio — todo desde un solo panel.

---

## Historias de Usuario

| # | Historia | Prioridad | Puntos | Back | Front | UX |
|---|---|:---:|:---:|:---:|:---:|:---:|
| [US-101](./US-101-registro-founder.md) | Registro de Founder | 🔴 Crítica | 8 | 3 | 3 | 2 |
| [US-102](./US-102-login.md) | Login | 🔴 Crítica | 6 | 2 | 3 | 1 |
| [US-103](./US-103-app-layout-autenticado.md) | App Layout Autenticado (Sidebar + Header) | 🔴 Crítica | 5 | — | 5 | — |
| [US-104](./US-104-dashboard-founder.md) | Dashboard del Founder | 🔴 Crítica | 5 | — | 5 | — |
| [US-105](./US-105-invitar-artista.md) | Invitar Artista al Estudio | 🟠 Alta | 7 | 3 | 3 | 1 |
| [US-106](./US-106-gestion-equipo-artistas.md) | Listado y Gestión del Equipo de Artistas | 🟠 Alta | 6 | 3 | 3 | — |
| [US-107](./US-107-alta-cliente.md) | Alta de Cliente en el Estudio | 🔴 Crítica | 7 | 2 | 4 | 1 |
| [US-108](./US-108-deal-potencial.md) | Registrar Deal Potencial (Nuevo Trabajo) | 🔴 Crítica | 8 | 4 | 3 | 1 |
| [US-109](./US-109-agenda-turnos.md) | Agenda y Turnos | 🔴 Crítica | 10 | 5 | 4 | 1 |
| [US-110](./US-110-disponibilidad-estudio.md) | Disponibilidad del Estudio | 🟠 Alta | 8 | 5 | 3 | — |
| [US-111](./US-111-facturacion-pagos.md) | Facturación y Pagos | 🔴 Crítica | 8 | 4 | 3 | 1 |
| [US-112](./US-112-portfolio-digital.md) | Portfolio Digital | 🟡 Media | 7 | 3 | 3 | 1 |
| [US-113](./US-113-inventario-insumos.md) | Inventario de Insumos | 🟡 Media | 6 | 3 | 3 | — |
| [US-114](./US-114-reportes-mvp.md) | Reportes MVP | 🟠 Alta | 6 | 3 | 3 | — |
| [US-115](./US-115-dashboard-clientes-reales.md) | Dashboard: Clientes reales | 🟡 Alta | 3 | — | 3 | — |
| [US-116](./US-116-vista-global-trabajos.md) | Vista Global de Trabajos | 🟠 Alta | 8 | 3 | 4 | 1 |
| [US-117](./US-117-dashboard-trabajos-pendientes.md) | Dashboard: Trabajos pendientes reales | 🟡 Alta | 3 | — | 3 | — |

**Total estimado: 113 puntos** (+14 por US-115, US-116 y US-117)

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

Semana 4
  └── US-105 Backend: InviteArtistUseCase + endpoint + StudioMembership infra
  └── US-105 Frontend: InviteArtistModal + useInviteArtist hook
  └── US-105 UX Writing: copy del modal + email de invitación
  └── US-106 Backend: FindArtistsByStudio enriquecido + UpdateMembershipStatusUseCase + endpoint
  └── US-106 Frontend: ArtistsPage + ArtistCard + useArtists + useUpdateMembership

Semana 5
  └── US-107 Backend: linkedUserId en Client + CreateClientUseCase actualizado + tests
  └── US-107 Frontend: ClientsPage + ClientForm + useClients + useCreateClient
  └── US-107 UX Writing: copy del formulario de cliente
  └── US-108 Backend: TattooWork entity + migración + CreateTattooWorkUseCase + tests  ← bloquea US-108 FE
  └── US-108 Frontend: TattooWorkForm + ClientDetailPage + hooks
  └── US-108 UX Writing: copy del formulario de deal + labels de status

Semana 6
  └── US-110 Backend: StudioAvailability entity + migración + use cases de disponibilidad + tests
  └── US-110 Frontend: AvailabilityConfigPage + formulario de días/franjas + useAvailability

Semana 7
  └── US-109 Backend: Appointment entity ya existe — hardening + validación contra disponibilidad + tests
  └── US-109 Frontend: AppointmentsPage + CalendarView + AppointmentForm + hooks
  └── US-109 UX Writing: copy del formulario de turno + estados del appointment

Semana 8
  └── US-111 Backend: Payment entity ya existe — CreatePaymentUseCase + comisiones + tests
  └── US-111 Frontend: PaymentsSection en AppointmentDetail + PaymentForm + hooks
  └── US-111 UX Writing: copy de métodos de pago + resumen financiero

Semana 9
  └── US-112 Backend: PortfolioItem entity ya existe — hardening + upload a S3/R2 + tests
  └── US-112 Frontend: PortfolioPage + PortfolioGrid + UploadModal + hooks
  └── US-112 UX Writing: copy del uploader + estados de carga
  └── US-113 Backend: InventoryItem entity ya existe — hardening + alerta de low stock + tests
  └── US-113 Frontend: InventoryPage + InventoryTable + ItemForm + hooks

Semana 10
  └── US-114 Backend: ReportsUseCase + endpoints de métricas + tests
  └── US-114 Frontend: ReportsPage + KPI cards + filtros de período
  └── US-116 Backend: FindTattooWorksByStudioUseCase + endpoint GET /works + tests
  └── US-116 Frontend: WorksPage + WorksStatusFilter + hook useWorks + ítem en NAV_ITEMS
  └── US-116 UX Writing: copy de página de trabajos + empty state

Semana 11
  └── US-115 Frontend: reemplazar mock clientes en dashboard por useClients real
  └── US-117 Frontend: sección "Trabajos pendientes" en dashboard usando useWorks
```

---

## Dependencias entre historias

```
US-101 (axios.ts + zustand store) ──────────────► US-102 (login usa la misma infra)
US-101 (auth guard) ─────────────────────────────► US-102 (redirect post-login)US-102 (login funcional) ───────────────────► US-103 (AppLayout necesita sesión activa para probar)
US-103 (AppLayout + UserAvatar) ──────────────► US-104 (Dashboard vive dentro del layout)
US-101 (axios.ts) ───────────────────────────► US-105 (useInviteArtist usa el cliente HTTP)
US-103 (AppLayout + ruta base) ──────────────► US-105 (InviteArtistModal vive dentro del panel)
US-105 (membresías + datos reales) ──────────► US-106 (lista de artistas necesita invitaciones previas)
US-103 (ruta /artistas en AppLayout) ────────► US-106 (ArtistsPage vive dentro del panel)
US-101 (axios.ts) ───────────────────────────► US-107 (useCreateClient usa el cliente HTTP)
US-103 (ruta /clientes en AppLayout) ───────────► US-107 (ClientsPage vive dentro del panel)
US-107 (cliente existente en la DB) ────────────► US-108 (TattooWork requiere clientId válido)
US-107 (ClientDetailPage) ────────────────────► US-108 (TattooWorkForm vive en la ficha del cliente)
US-110 (disponibilidad configurada) ────────────► US-109 (Appointment valida contra disponibilidad del estudio)
US-105/106 (artistas con membresía) ────────────► US-109 (Appointment requiere artistId válido)
US-107 (clientes en la DB) ─────────────────────► US-109 (Appointment requiere clientId válido)
US-109 (appointment existente) ─────────────────► US-111 (Payment se registra sobre un appointment)
US-103 (ruta /agenda en AppLayout) ─────────────► US-109 (AppointmentsPage vive dentro del panel)
US-103 (ruta /portfolio en AppLayout) ──────────► US-112 (PortfolioPage vive dentro del panel)
US-103 (ruta /inventario en AppLayout) ─────────► US-113 (InventoryPage vive dentro del panel)
US-103 (ruta /reportes en AppLayout) ───────────► US-114 (ReportsPage vive dentro del panel)
US-109 + US-111 (datos reales) ─────────────────► US-114 (Reportes usan datos de turnos y pagos)
US-108 (TattooWork entity + repositorio) ───────► US-116 (FindTattooWorksByStudio usa el mismo repositorio)
US-103 (ruta /trabajos en AppLayout) ───────────► US-116 (WorksPage vive dentro del panel)
US-104 (dashboard structure) + US-116 (endpoint works) ─► US-117 (sección dashboard trabajos pendientes)
US-107 (useClients hook) + US-104 (dashboard) ──► US-115 (reemplaza mock clientes en dashboard)```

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
| `useInviteArtist` | `site/src/features/artists/hooks/use-invite-artist.ts` | Mutation: invita artista por email |
| `useArtists` | `site/src/features/artists/hooks/use-artists.ts` | Query: lista de artistas del estudio con membresía |
| `useUpdateMembership` | `site/src/features/artists/hooks/use-update-membership.ts` | Mutation: suspende o reactiva una membresía |
| `ArtistCard` | `site/src/features/artists/components/artist-card.tsx` | Card de artista con datos y menú de acciones |
| `MembershipStatusBadge` | `site/src/features/artists/components/membership-status-badge.tsx` | Badge de estado de membresía (pending/active/suspended) |
| `InviteArtistModal` | `site/src/features/artists/components/invite-artist-modal.tsx` | Modal con formulario de invitación |
| `InviteArtistUseCase` | `api/src/application/artists/use-cases/invite-artist.use-case.ts` | Crea membresía pending y encola email |
| `UpdateMembershipStatusUseCase` | `api/src/application/artists/use-cases/update-membership-status.use-case.ts` | Suspende o reactiva una membresía |
| `Client.linkedUserId` | `api/src/domain/clients/client.entity.ts` | Vinculación opcional al User de Negroni (killer feature base) |
| `useCreateClient` | `site/src/features/clients/hooks/use-create-client.ts` | Mutation: crea cliente en el estudio |
| `useClients` | `site/src/features/clients/hooks/use-clients.ts` | Query: listado de clientes del estudio con filtro client-side |
| `ClientsPage` | `site/src/pages/clients-page.tsx` | Página de listado de clientes con buscador |
| `ClientDetailPage` | `site/src/pages/client-detail-page.tsx` | Ficha del cliente con historial de trabajos |
| `LinkedAccountBadge` | `site/src/features/clients/components/linked-account-badge.tsx` | Badge de cuenta Negroni vinculada |
| `TattooWork` entity | `api/src/domain/tattoo-works/tattoo-work.entity.ts` | Nueva entidad: proyecto de tatuaje con ciclo de vida |
| `TattooWorkOrmEntity` | `api/src/infrastructure/tattoo-works/persistence/` | ORM + migración de la tabla `tattoo_work` |
| `CreateTattooWorkUseCase` | `api/src/application/tattoo-works/use-cases/` | Registra un deal potencial con status `draft` |
| `TattooWorkForm` | `site/src/features/clients/components/tattoo-work-form.tsx` | Formulario de nueva consulta / deal |
| `TattooWorkStatusBadge` | `site/src/features/clients/components/tattoo-work-status-badge.tsx` | Badge de estado del trabajo (draft → completed) |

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

**Artistas (US-105 + US-106)**
13. ✅ El founder puede invitar a un artista existente por email con un porcentaje de comisión
14. ✅ El artista invitado aparece en la lista con badge "Pendiente" sin recargar la página
15. ✅ El founder puede suspender un artista activo desde el menú de la card
16. ✅ El founder puede reactivar un artista suspendido desde el menú de la card
17. ✅ Un artista suspendido recibe 403 al intentar acceder al panel (StudioContextGuard)
18. ✅ El founder no puede suspenderse a sí mismo ni a otro founder
19. ✅ La ruta `/artistas` es accesible desde el sidebar y muestra el estado vacío o la lista
20. ✅ Tests de integración de `InviteArtistUseCase` y `UpdateMembershipStatusUseCase` pasan en CI

**Clientes (US-107 + US-108)**
21. ✅ Founder y artista pueden crear un cliente con solo el nombre (cliente anónimo)
22. ✅ Si el email del cliente coincide con una cuenta de Negroni, `linkedUserId` queda vinculado automáticamente
23. ✅ El artista ve solo sus clientes; el founder ve todos
24. ✅ La ruta `/clientes` es accesible desde el sidebar con buscador funcional
25. ✅ La ficha del cliente (`/clientes/:id`) muestra los datos y la sección de trabajos
26. ✅ Founder o artista puede registrar un deal potencial desde la ficha del cliente
27. ✅ El deal se crea con `status: draft` y aparece en la lista de trabajos sin recargar
28. ✅ `TattooWorkStatusBadge` muestra "Consulta" para los deals en estado `draft`
29. ✅ Tests de `CreateTattooWorkUseCase` pasan en CI con todos los casos de borde cubiertos

---

*Última actualización: Fase 1 — Negroni v0.4*
