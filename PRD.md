# PRD — Negroni

> **Producto:** Negroni — ERP SaaS para estudios de tatuaje
> **Versión:** 0.3.0-draft
> **Status:** Draft
> **Fecha:** 2026-03-16
> **Última actualización:** 2026-03-18 — agregado feature: Gestión de Trabajos Potenciales (vista global + dashboard)
> **Autor:** [PENDIENTE]
> **Squad:** [PENDIENTE]
> **Jira Epic:** [PENDIENTE]
> **Audiencia:** Inversores + Equipo técnico

---

## Tabla de contenidos

1. [Problem Statement](#1-problem-statement)
2. [Visión](#2-visión)
3. [Target Users](#3-target-users)
4. [Scope](#4-scope)
5. [Functional Requirements](#5-functional-requirements)
6. [UX / User Experience](#6-ux--user-experience)
7. [Technical Architecture](#7-technical-architecture)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Success Metrics](#9-success-metrics)
10. [Open Questions](#10-open-questions)
11. [Future Considerations](#11-future-considerations)
12. [Conexión con SDD](#12-conexión-con-sdd)

---

## §1 Problem Statement

Los estudios de tatuaje operan con herramientas fragmentadas — agendas físicas, Excel y WhatsApp — para coordinar artistas, clientes y turnos. Esa fragmentación genera problemas concretos:

1. **Gestión de turnos caótica** — sin visibilidad compartida entre artistas del estudio.
2. **Sin historial del cliente** — sin registro de trabajos previos, preferencias ni notas médicas.
3. **Gestión financiera informal** — sin control de señas, ingresos, comisiones ni rentabilidad por artista.
4. **Comunicación ineficiente** — entre el estudio, los artistas y los clientes.
5. **Sin portfolio digital organizado** — limitando la capacidad de atraer nuevos clientes.
6. **Sin trazabilidad de insumos** — tintas, agujas y materiales sin control de stock.

No existe hoy una solución vertical, accesible y pensada específicamente para la industria del tatuaje en Argentina y LATAM. Las alternativas genéricas (Fresha, Booksy) no cubren la complejidad del negocio: gestión de comisiones por artista, deals potenciales (TattooWork), portfolios digitales y multi-tenancy real.

---

## §2 Visión

**Negroni** es una plataforma SaaS de tipo ERP diseñada específicamente para estudios de tatuaje. Centraliza la gestión operativa, administrativa y creativa del estudio, reemplazando métodos manuales por un sistema unificado accesible desde cualquier dispositivo.

> *"El tatuaje es arte permanente. La gestión de tu estudio también debería serlo."*

### Propuesta de valor

- **Para el Founder:** visibilidad total del negocio — agenda, finanzas, equipo y portfolio — desde un solo lugar.
- **Para el Artista:** herramienta simple que no interfiere con su trabajo creativo, adaptada a su realidad operativa.
- **Para la industria:** primera solución vertical para estudios de tatuaje en LATAM.

### Mercado objetivo

| Fase | Geografía | Timeline |
|---|---|---|
| Fase 1 | Argentina (go-to-market) | Actual |
| Fase 2 | LATAM — México, Colombia, Chile, Uruguay | Post-PMF |

---

## §3 Target Users

### Perfil 1 — Founder / Admin del estudio

- **Rol:** Administrador central del estudio en Negroni.
- **Contexto:** Dueño o manager de estudio independiente, 1 a 20 artistas. En proceso de profesionalización del negocio.
- **Tech-savvy:** Relativo — maneja apps pero no es técnico.
- **Responsabilidades en Negroni:** Configuración del estudio, gestión de artistas (invitar, suspender, configurar comisiones), agenda global, reportes financieros, portfolio institucional.
- **Dolor principal:** No tiene visibilidad del negocio en tiempo real. Opera con Excel y WhatsApp.

### Perfil 2 — Artista Tatuador/a

- **Rol:** Usuario operativo diario del estudio.
- **Contexto:** Freelance o empleado del estudio. Usa Instagram activamente como portfolio y canal de captación.
- **Tech-savvy:** Bajo — manejo básico de apps móviles e Instagram. El producto debe adaptarse a su realidad sin fricción.
- **Responsabilidades en Negroni:** Gestión de su propia agenda, sus clientes asignados, su portfolio personal.
- **Restricciones de acceso:** No puede ver clientes ni finanzas de otros artistas. No tiene acceso a reportes globales.
- **Dolor principal:** Pierde tiempo coordinando turnos por WhatsApp. No tiene historial de sus clientes.

### Perfil 3 — Cliente del tatuaje (perfil emergente)

- **Rol:** Usuario anónimo con acceso acotado a funcionalidad pública.
- **Contexto:** Cliente potencial o existente del estudio.
- **Alcance en v1:** Portfolio público del estudio (lectura). Estado de turno propio (en evaluación).
- **Nota:** El alcance de este perfil está en definición. El portal de cliente autenticado está fuera del scope v1.

### Fuera de scope de usuarios

- **Proveedores** — no son usuarios del sistema en ninguna fase planificada.

---

## §4 Scope

### In Scope — v1

Los siguientes 13 módulos están dentro del alcance de la versión 1:

| # | Módulo | Descripción |
|---|---|---|
| 1 | **Autenticación** | Registro, login, refresh token, gestión de sesión |
| 2 | **Gestión de Studios** | Creación y configuración del estudio (multi-tenant) |
| 3 | **Gestión de Artistas** | Invitaciones por email, membresías, roles, estados |
| 4 | **CRM de Clientes** | Alta, edición, historial, vinculación con cuentas Negroni |
| 5 | **TattooWork — Deal Potencial** | Registro y ciclo de vida de un trabajo potencial |
| 6 | **Agenda y Turnos** | Creación, asignación y gestión de appointments |
| 7 | **Facturación / Pagos** | Registro de pagos por turno, métodos de pago |
| 8 | **Portfolio Digital** | Carga y gestión de trabajos del estudio |
| 9 | **Inventario de Insumos** | Control de stock de tintas, agujas y materiales |
| 10 | **Dashboard con KPIs** | Vista ejecutiva del negocio |
| 11 | **Notificaciones por email** | Invitaciones a artistas, recordatorios de turno |
| 12 | **Landing page pública** | Página institucional del producto |
| 13 | **Reportes** | Cantidad de artistas, estudios activos y transacciones |

### Out of Scope — v1

Los siguientes ítems están explícitamente fuera del alcance de v1:

| Item | Nota |
|---|---|
| App móvil nativa | Roadmap Fase posterior |
| Integración WhatsApp | Sin proveedor evaluado — Diferida sin fecha |
| Stripe / MercadoPago (billing real) | Roadmap Fase 4 |
| Integración Instagram (importar portfolio) | Roadmap Fase posterior |
| Portal del cliente autenticado | Exploratoria — no en roadmap oficial |
| Imágenes de referencia en TattooWork | Diferido a Fase 3 |

---

## §5 Functional Requirements

Los requisitos usan keywords RFC 2119: **MUST** (obligatorio), **SHOULD** (recomendado), **MAY** (opcional).

Las marcas de confianza indican el origen: **[INFERIDO]** = evidencia directa en código, **[ASUMIDO]** = lógica razonable sin evidencia directa.

---

### AUTH — Autenticación y Onboarding

| ID | Requisito | Marca |
|---|---|---|
| R-AUTH-01 | El sistema MUST permitir que un founder se registre con email, password, nombre completo, nombre del estudio y slug. Al registrarse, MUST crearse automáticamente un Studio y una StudioMembership con rol `founder`. | [INFERIDO] |
| R-AUTH-02 | El sistema MUST emitir access token y refresh token al completar registro o login exitoso. | [INFERIDO] |
| R-AUTH-03 | El sistema MUST permitir refresh silencioso del access token usando cookie `httpOnly`. | [INFERIDO] |
| R-AUTH-04 | El sistema MUST redirigir a `/login` en rutas protegidas cuando no hay sesión activa. | [INFERIDO] |
| R-AUTH-05 | El sistema MUST generar slugs únicos para el estudio con fallback automático (hasta 5 intentos con sufijo numérico). | [INFERIDO] |

---

### ART — Gestión de Artistas

| ID | Requisito | Marca |
|---|---|---|
| R-ART-01 | El sistema MUST permitir al Founder invitar artistas al estudio por email con un porcentaje de comisión configurable. | [INFERIDO] |
| R-ART-02 | El sistema MUST crear una `StudioMembership` con status `pending` al enviar una invitación, transitando a `active` cuando el artista acepta. | [INFERIDO] |
| R-ART-03 | El sistema MUST permitir al Founder suspender o reactivar artistas activos. | [INFERIDO] |
| R-ART-04 | El sistema MUST retornar error 403 cuando un artista con membresía `suspended` intenta acceder al panel. | [INFERIDO] |
| R-ART-05 | El sistema MUST impedir que el Founder se suspenda a sí mismo. | [INFERIDO] |
| R-ART-06 | El sistema MUST enviar email de invitación al artista cuando el Founder lo invita. | [ASUMIDO] |

---

### CRM — CRM de Clientes

| ID | Requisito | Marca |
|---|---|---|
| R-CRM-01 | El sistema MUST permitir crear un cliente con solo el nombre (cliente anónimo sin email). | [INFERIDO] |
| R-CRM-02 | El sistema MUST vincular automáticamente `linkedUserId` cuando el email del cliente coincide con una cuenta de Negroni existente. | [INFERIDO] |
| R-CRM-03 | El sistema MUST filtrar la lista de clientes por rol: artistas ven solo sus clientes asignados, el founder ve todos. | [INFERIDO] |
| R-CRM-04 | El sistema MUST rechazar con error 409 si se intenta crear un cliente con un email que ya existe en el estudio. | [INFERIDO] |
| R-CRM-05 | El sistema MUST proveer CRUD completo de clientes (crear, listar, obtener por ID, actualizar, eliminar). | [INFERIDO] |

---

### TW — TattooWork (Deal Potencial)

| ID | Requisito | Marca |
|---|---|---|
| R-TW-01 | El sistema MUST permitir registrar un deal potencial (TattooWork) con `description` obligatoria y status inicial `draft`. | [INFERIDO] |
| R-TW-02 | El sistema MUST validar que el `clientId` proporcionado pertenece al `studioId` del contexto. | [INFERIDO] |
| R-TW-03 | El sistema MUST auto-asignar al artista creador cuando éste registra un deal sin especificar `artistId`. | [INFERIDO] |
| R-TW-04 | El sistema MUST soportar el ciclo de vida completo: `draft → quoted → scheduled → in_progress → completed / cancelled`. | [INFERIDO] |
| R-TW-05 | El sistema SHOULD permitir adjuntar imágenes de referencia a un TattooWork. | [ASUMIDO] — diferido a Fase 3 |
| R-TW-06 | El sistema MUST proveer un endpoint que liste todos los TattooWorks del estudio, sin filtrar por cliente, con soporte de filtro opcional por `status`. El Founder ve todos; el Artista ve solo los que tiene asignados. | [NUEVO] — US-116 |

---

### APT — Agenda y Turnos

| ID | Requisito | Marca |
|---|---|---|
| R-APT-01 | El sistema MUST permitir crear appointments con artista, cliente, fecha/hora, duración, seña y monto total. | [INFERIDO] |
| R-APT-02 | El sistema MUST soportar transición de status del appointment: `pending → confirmed → in_progress → completed / cancelled`. | [INFERIDO] |
| R-APT-03 | El sistema MUST listar appointments por estudio. | [INFERIDO] |
| R-APT-04 | El sistema SHOULD enviar recordatorios automáticos de turno al cliente por email. | [ASUMIDO] |
| R-APT-05 | El sistema MUST permitir al Founder configurar la agenda de disponibilidad horaria global del estudio: días de la semana habilitados y franjas horarias de apertura/cierre. | [NUEVO] |
| R-APT-06 | El sistema MUST exponer un endpoint que retorne los bloques de tiempo disponibles para un día dado, calculados a partir de la disponibilidad global del estudio y los appointments ya agendados. | [NUEVO] |
| R-APT-07 | El sistema MUST considerar la duración del appointment para determinar si un bloque de tiempo está disponible (sin solapamiento). | [NUEVO] |
| R-APT-08 | El sistema SHOULD permitir al Founder definir la duración por defecto de un bloque de turno (ej: 60, 90, 120 minutos). | [NUEVO] |
| R-APT-09 | El sistema MUST restringir la creación de appointments fuera de los bloques de disponibilidad configurados del estudio. | [NUEVO] |

---

### BIL — Facturación y Pagos

| ID | Requisito | Marca |
|---|---|---|
| R-BIL-01 | El sistema MUST permitir registrar pagos asociados a un appointment con método de pago (cash, transfer, card, crypto). | [INFERIDO] |
| R-BIL-02 | El sistema MUST listar todos los pagos de un appointment. | [INFERIDO] |
| R-BIL-03 | El sistema SHOULD calcular comisiones automáticas por artista en base al porcentaje configurado. La lógica de cálculo es configurable por el Founder. | [ASUMIDO] |

---

### PORT — Portfolio Digital

| ID | Requisito | Marca |
|---|---|---|
| R-PORT-01 | El sistema MUST permitir subir, listar y eliminar items de portfolio por estudio. | [INFERIDO] |
| R-PORT-02 | El sistema SHOULD exponer una URL pública del portfolio del estudio compartible con clientes. | [ASUMIDO] — planificado Fase 2 |

---

### INV — Inventario de Insumos

| ID | Requisito | Marca |
|---|---|---|
| R-INV-01 | El sistema MUST permitir registrar, listar y actualizar items de inventario por estudio. | [INFERIDO] |
| R-INV-02 | El sistema SHOULD alertar cuando el stock de un item cae por debajo del umbral configurado (`low_stock_threshold`). | [ASUMIDO] |

---

### REP — Reportes y Dashboard

| ID | Requisito | Marca |
|---|---|---|
| R-REP-01 | El sistema MUST proveer un dashboard con KPIs del estudio. | [INFERIDO] |
| R-REP-02 | El sistema MUST incluir en los reportes MVP: cantidad de artistas activos, cantidad de estudios y volumen de transacciones. | [INFERIDO] — scope cerrado por PO |
| R-REP-03 | El dashboard MUST mostrar los últimos 3 clientes registrados en el estudio, ordenados por fecha de alta descendente, usando datos reales (no mock). Si no hay clientes, MUST mostrar empty state con CTA para registrar el primero. | [NUEVO] — US-115 |
| R-REP-04 | El dashboard MUST mostrar una sección "Trabajos pendientes" con los últimos 5 TattooWorks en estado `draft` o `quoted`, ordenados por `createdAt DESC`, usando datos reales. Si no hay trabajos pendientes, MUST mostrar empty state con CTA para registrar el primero desde la ficha de un cliente. | [NUEVO] — US-117 |

---

## §6 UX / User Experience

> **[PENDIENTE]** — Esta sección requiere trabajo de diseño. A completar antes de iniciar desarrollo de interfaces.

Aspectos a documentar:
- Wireframes o mockups de flujos principales (Founder onboarding, invitación de artista, agenda semanal, deal pipeline)
- Guía de estilo / design system (en curso con shadcn/ui + Tailwind)
- Principios de UX para el perfil Artista (bajo tech-savvy, mobile-first real aunque sin app nativa)
- Flujo del cliente anónimo en portfolio público

---

## §7 Technical Architecture

> **[PENDIENTE]** — Esta sección requiere alineamiento técnico del equipo. A completar en fase SDD.

Para referencia del equipo, el stack actual inferido desde el código:

**Backend:** NestJS 11 + TypeScript + MikroORM 6 + PostgreSQL 16
**Frontend:** Vite + React + TypeScript + TailwindCSS + shadcn/ui + React Query + Zustand + React Router v6
**Infraestructura:** Redis (queues + cache), AWS S3 / Cloudflare R2 (imágenes), Docker Compose
**Arquitectura:** Hexagonal / Clean Architecture (domain / application / infrastructure layers)
**Auth:** JWT + Passport.js — access token en memoria, refresh token en cookie httpOnly
**Multi-tenancy:** Row-level isolation por `studio_id`
**Validación:** class-validator (backend) + Zod (frontend)
**Cola de tareas:** BullMQ + Redis

Aspectos a documentar en esta sección:
- Diagrama de arquitectura de alto nivel
- Modelo de datos (entidades principales y relaciones)
- Estrategia de deployment y CI/CD
- Decisiones de ADR pendientes

---

## §8 Non-Functional Requirements

> **[PENDIENTE]** — A definir con el equipo técnico antes del release v1.

Aspectos a cubrir:
- Performance (tiempos de respuesta API, tamaño de bundle frontend)
- Disponibilidad y SLA para estudios en producción
- Seguridad (OWASP, manejo de datos personales de clientes)
- Escalabilidad (límites de artistas por estudio, volumen de imágenes en portfolio)
- Cumplimiento legal (privacidad de datos, consideraciones LATAM)

---

## §9 Success Metrics

Las siguientes métricas fueron validadas por el PO para el período post-lanzamiento:

### Métricas de adopción

| Métrica | Mes 1 | Mes 3 | Mes 6 |
|---|---|---|---|
| Estudios activos | 1 | 4 | 8 |

### Métricas de negocio

| Métrica | Target | Notas |
|---|---|---|
| Revenue ARS | $50.000/mes | Target inicial post-lanzamiento |
| Churn mensual | < 5% | Objetivo de retención |
| Retención | 100% en primeros estudios | Foco en PMF antes de escalar |

### Métricas de producto

| Métrica | Definición | Target |
|---|---|---|
| Activación | Registro completado = activación | 100% de estudios registrados activan |
| NPS | [PENDIENTE] — a medir post-lanzamiento | > 50 (objetivo de referencia del README) |

### Fase 2 — Expansión LATAM

Las métricas de expansión se definirán al alcanzar PMF en Argentina.

---

## §10 Open Questions

Estado de las 8 preguntas abiertas identificadas durante la entrevista:

| # | Pregunta | Estado | Resolución |
|---|---|---|---|
| OQ-01 | Relación TattooWork vs Appointment (¿1:N?) | **DIFERIDA** | A resolver en diseño técnico Fase 2 |
| OQ-02 | Billing / Planes — enforcement de límites por plan | **DIFERIDA** | Sin fecha — fuera de scope v1 |
| OQ-03 | Portfolio público — URL compartible del estudio | **FASE 2** | Planificado post-PMF Argentina |
| OQ-04 | Comisiones — cuándo y cómo se calcula | **CONFIGURABLE** | El Founder configura el porcentaje. Lógica de cálculo a detallar en diseño técnico |
| OQ-05 | Integración WhatsApp para notificaciones | **DIFERIDA** | Sin proveedor evaluado. No en roadmap v1 |
| OQ-06 | Multi-studio — ¿puede un artista pertenecer a múltiples estudios? | **BLOQUEADO POR NEGOCIO** | Un artista pertenece a un solo estudio a la vez. Decisión de negocio, no técnica |
| OQ-07 | Portal del cliente autenticado | **EXPLORATORIA** | No en roadmap oficial. `linkedUserId` es infraestructura preparatoria |
| OQ-08 | Alcance exacto de Reportes MVP | **CERRADA** | Scope definido: cantidad de artistas, estudios activos y transacciones |

---

## §11 Future Considerations

> **[PENDIENTE]** — A completar con roadmap validado por el PO.

Items candidatos para Fase 2 y posteriores (basados en conversaciones previas y código existente):

- **Fase 2:** Portfolio público con URL compartible, relación TattooWork-Appointment, expansión LATAM
- **Fase 3:** Imágenes de referencia en TattooWork, portal del cliente autenticado (exploratoria)
- **Fase 4:** Integración con Stripe / MercadoPago, integración Instagram, notificaciones WhatsApp
- **Exploratoria:** Enforcement de límites por plan de billing, multi-studio para artistas freelance

---

## §12 Conexión con SDD

Este PRD es el input para el flujo de Spec-Driven Development (SDD) del equipo técnico.

### Features para /sdd-new

Cada módulo del §4 es un candidato para una SDD. Orden recomendado por dependencias:

```
/sdd-new auth                    → §AUTH — Autenticación y onboarding
/sdd-new studios                 → §2 Gestión de Studios (multi-tenant)
/sdd-new artistas                → §ART — Gestión de Artistas
/sdd-new crm-clientes            → §CRM — CRM de Clientes
/sdd-new tattoowork              → §TW — TattooWork Deal Potencial
/sdd-new agenda-turnos           → §APT — Agenda y Turnos
/sdd-new facturacion             → §BIL — Facturación y Pagos
/sdd-new portfolio               → §PORT — Portfolio Digital
/sdd-new inventario              → §INV — Inventario de Insumos
/sdd-new dashboard-reportes      → §REP — Reportes y Dashboard
/sdd-new agenda-disponibilidad   → §APT — Agenda de turnos disponibles (US suelta, Épica 5)
/sdd-new tattoowork-vista-global → §TW — Vista global de trabajos + sección en menú (US-116)
/sdd-new dashboard-trabajos-pendientes → §REP — Dashboard: trabajos pendientes reales (US-117)
```

### Épica 5 — Agenda de Disponibilidad del Estudio
<!-- AGREGADO en v0.2.0-draft — 2026-03-16 -->

**Módulo:** APT — Agenda y Turnos
**Alcance:** Solo uso interno (Founder + Artistas). Sin portal de cliente.
**Decisiones del PO confirmadas:**
- Disponibilidad horaria global del estudio (no por artista individual) para el MVP.
- Sin cara al cliente — sin portal externo ni booking público.

#### Historias de usuario

| ID | Título | Actor | Descripción breve |
|---|---|---|---|
| US-APT-01 | Configurar disponibilidad del estudio | Founder | Como Founder, quiero definir los días y franjas horarias en que el estudio atiende, para que el sistema use esa base al calcular disponibilidad. |
| US-APT-02 | Consultar bloques disponibles | Founder / Artista | Como usuario interno, quiero ver los bloques de tiempo disponibles para un día dado, para agendar turnos sin solapamientos. |
| US-APT-03 | Validar appointment contra disponibilidad | Sistema | El sistema debe rechazar la creación de un appointment en un horario fuera de la disponibilidad configurada del estudio. |

**Open Question relacionada:**
> OQ-09 — ¿La duración por defecto del bloque de turno es configurable por el Founder o fija por el sistema? Estado: ABIERTA — a resolver en diseño técnico de Épica 5.

---

### US-116 — Vista global de Trabajos (sección "Trabajos" en el menú)
<!-- AGREGADO en v0.3.0-draft — 2026-03-18 -->

**Módulo:** TW — TattooWork · REP — Navegación
**Alcance:** Backend (endpoint nuevo) + Frontend (nueva página + ítem de navegación).
**Depende de:** US-108 (entidad TattooWork y endpoint por cliente ya existentes).

**Historia:**
Como Founder del estudio,
quiero tener una sección "Trabajos" en el menú de navegación con el listado global de todos los deals del estudio,
para tener visibilidad del pipeline completo sin tener que entrar a la ficha de cada cliente.

**Criterios de aceptación:**
- ✓ El sidebar incluye el ítem "Trabajos" con ruta `/trabajos`, habilitado (no "Próximamente").
- ✓ La página `/trabajos` lista todos los TattooWorks del estudio con: nombre del cliente, descripción (truncada), status badge, artista asignado, fecha de alta.
- ✓ Se puede filtrar la lista por status (todos / solo `draft` / solo `quoted` / completados).
- ✓ El Founder ve todos los trabajos del estudio; el Artista ve solo los que tiene asignados.
- ✓ Cada fila tiene link a la ficha del cliente (`/clientes/:id`) para acceso rápido.
- ✓ Si no hay trabajos, se muestra empty state con CTA "Registrar el primer trabajo" que navega a `/clientes`.
- ✓ El endpoint `GET /studios/:studioId/works` soporta query param `?status=draft` para filtrar.

**Requisito origen:** R-TW-06
**Comando SDD:** `/sdd-new tattoowork-vista-global`
**Estimación orientativa:** M (BE: 3 · FE: 4 · UX: 1)

---

### US-117 — Dashboard: Trabajos pendientes con datos reales
<!-- AGREGADO en v0.3.0-draft — 2026-03-18 -->

**Módulo:** REP — Dashboard
**Alcance:** Solo Frontend — consume el endpoint nuevo de US-116.
**Depende de:** US-116 (endpoint `GET /studios/:studioId/works` disponible), US-104 (estructura del dashboard).

**Historia:**
Como Founder del estudio,
quiero ver una sección "Trabajos pendientes" en el dashboard con los deals activos del estudio,
para tener visibilidad inmediata del pipeline de trabajo al entrar al panel.

**Criterios de aceptación:**
- ✓ El dashboard muestra una sección "Trabajos pendientes" con hasta 5 TattooWorks en estado `draft` o `quoted`, ordenados por `createdAt DESC`.
- ✓ Cada ítem muestra: nombre del cliente, descripción (truncada a 1 línea), `TattooWorkStatusBadge`, artista asignado (si existe).
- ✓ Si no hay trabajos pendientes, se muestra un empty state: "No hay trabajos pendientes." + CTA "Ver todos los clientes" que navega a `/clientes`.
- ✓ Link al pie: "Ver todos los trabajos →" que navega a `/trabajos`.
- ✓ Mientras se cargan los datos, se muestra skeleton de 3 filas.
- ✓ Los datos son reales (no mock) — consume `GET /studios/:studioId/works?status=draft`.

**Requisito origen:** R-REP-04
**Comando SDD:** `/sdd-new dashboard-trabajos-pendientes`
**Estimación orientativa:** S (FE: 3)

---

### US-115 — Dashboard: Clientes reales en sección "Clientes recientes"
<!-- AGREGADO en v0.2.0-draft — 2026-03-18 -->

**Módulo:** REP — Dashboard
**Alcance:** Solo Frontend — sin cambios en backend.
**Dependencias:** US-104 (mock data a reemplazar), US-107 (hook `useClients` disponible).

| ID | Título | Actor | Descripción breve |
|---|---|---|---|
| US-115 | Clientes reales en dashboard | Founder | Como Founder, quiero ver los últimos clientes registrados en el dashboard con datos reales, para saber de un vistazo quiénes se sumaron recientemente. |

---

### Bootstrapear el contexto del proyecto

```
/sdd-init
```

El orquestador SDD leerá este PRD.md como input para exploración y propuesta de cada feature.

---

*Generado por prd-generate v1.0 — 2026-03-16*
*Proyecto: negroni | 7/7 bloques confirmados por PO*
*Herramienta: redbee studios PRD Agent — https://redbee.io*
