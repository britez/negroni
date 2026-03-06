# 🍊 Negroni

> **SaaS ERP para la gestión integral de estudios de tatuaje**

---

## 📌 Visión del Producto

**Negroni** es una plataforma SaaS de tipo ERP diseñada específicamente para estudios de tatuaje. Nace de la necesidad real del sector de contar con una herramienta digital moderna que centralice la gestión operativa, administrativa y creativa de un estudio de tattoo, reemplazando los métodos manuales (agendas físicas, hojas de cálculo, grupos de WhatsApp) por un sistema unificado, accesible desde cualquier dispositivo.

---

## 🎯 Problema que Resuelve

Los estudios de tatuaje enfrentan desafíos operativos únicos:

- **Gestión de turnos caótica**: agendas fragmentadas entre múltiples artistas.
- **Falta de historial del cliente**: sin registro de trabajos previos, preferencias o alergias.
- **Gestión financiera informal**: sin control de ingresos, seña, gastos o rentabilidad por artista.
- **Comunicación ineficiente**: coordinación de clientes y artistas por mensajería informal.
- **Ausencia de portfolio digital**: sin vitrina de trabajos organizada para atraer nuevos clientes.
- **Sin trazabilidad de insumos**: el stock de tintas, agujas y materiales se maneja sin control.

---

## 💡 Propuesta de Valor

| Beneficio | Descripción |
|---|---|
| 🗓️ Agenda inteligente | Gestión de turnos por artista, con confirmación automática al cliente |
| 👤 CRM de clientes | Ficha completa con historial, fotos de trabajos, alergias y preferencias |
| 💰 Control financiero | Registro de señas, pagos, comisiones por artista y reportes de rentabilidad |
| 🖼️ Portfolio digital | Galería pública por artista y estudio, integrable con redes sociales |
| 📦 Stock de insumos | Control de inventario de tintas, agujas y materiales de trabajo |
| 📊 Reportes y analytics | Dashboards de rendimiento del negocio en tiempo real |
| 🔔 Notificaciones | Recordatorios automáticos de turno vía email/WhatsApp |

---

## 👥 Segmento de Mercado

### Cliente principal
- **Estudios de tatuaje independientes** de 1 a 20 artistas.
- Estudios con al menos un responsable administrativo (dueño/a o manager).
- Estudios en proceso de profesionalización y crecimiento.

### Mercado objetivo inicial
- 🇦🇷 Argentina (mercado de prueba / go-to-market)
- 🌎 Expansión a LATAM en fase siguiente: México, Colombia, Chile, Uruguay.

### Perfil del usuario
- **Founder / Host del estudio**: registra el estudio en Negroni, tiene control total del negocio, configuración del plan, reportes globales e invita/gestiona artistas.
- **Artista tatuador/a**: es invitado al estudio por el Founder, gestiona su propia agenda, sus clientes asignados y su portfolio personal.

---

## 🏠 Esquema de Gestión del Estudio

Cada estudio en Negroni tiene un **Founder / Host** que lo crea y administra. El Founder puede invitar artistas a su estudio. Cada artista gestiona de forma autónoma su propia agenda, sus clientes y su portfolio dentro del contexto de ese estudio.

```
 ┌──────────────────────────────────────────────────────────┐
 │                      NEGRONI PLATFORM                    │
 │                                                          │
 │  ┌────────────────────────────────────────────────────┐  │
 │  │                  ESTUDIO (tenant)                  │  │
 │  │                                                    │  │
 │  │   👑 Founder / Host                               │  │
 │  │      │                                             │  │
 │  │      ├── Configura el estudio y plan               │  │
 │  │      ├── Invita artistas (por email)               │  │
 │  │      ├── Ve reportes globales del estudio          │  │
 │  │      └── Gestiona facturación y suscripción        │  │
 │  │                                                    │  │
 │  │   🎨 Artista 1 (invitado)                         │  │
 │  │      ├── Gestiona su agenda y turnos               │  │
 │  │      ├── Gestiona sus clientes asignados           │  │
 │  │      └── Sube y administra su portfolio            │  │
 │  │                                                    │  │
 │  │   🎨 Artista 2 (invitado)                         │  │
 │  │      ├── Gestiona su agenda y turnos               │  │
 │  │      ├── Gestiona sus clientes asignados           │  │
 │  │      └── Sube y administra su portfolio            │  │
 │  │                                                    │  │
 │  │   🎨 Artista N ...                                │  │
 │  └────────────────────────────────────────────────────┘  │
 │                                                          │
 └──────────────────────────────────────────────────────────┘
```

### Flujo de incorporación de un artista

```
1. Founder accede a "Gestión de Artistas" en el panel
2. Ingresa el email del artista y configura su comisión %
3. El sistema envía un email de invitación al artista
4. El artista acepta la invitación y crea su cuenta
5. El artista queda asociado al estudio con estado: activo
6. El artista puede comenzar a operar (agenda, clientes, portfolio)
```

### Permisos por rol

| Acción | Founder | Artista |
|---|:---:|:---:|
| Configurar datos del estudio | ✅ | ❌ |
| Gestionar plan y suscripción | ✅ | ❌ |
| Invitar / remover artistas | ✅ | ❌ |
| Ver reportes globales del estudio | ✅ | ❌ |
| Ver agenda de todos los artistas | ✅ | ❌ |
| Gestionar su propia agenda | ✅ | ✅ |
| Crear y editar clientes | ✅ | ✅ |
| Ver clientes de otros artistas | ✅ | ❌ |
| Registrar pagos de sus turnos | ✅ | ✅ |
| Subir trabajos al portfolio | ✅ | ✅ |
| Gestionar inventario | ✅ | ❌ |

---

## 🧩 Módulos del Sistema (MVP)

### 1. 🗓️ Gestión de Agenda y Turnos
- Calendario visual por artista (día/semana/mes)
- Alta, edición y cancelación de turnos
- Asignación de turno a artista específico
- Estado del turno: Pendiente / Confirmado / En curso / Completado / Cancelado
- Registro de seña/depósito al reservar
- Recordatorios automáticos por email al cliente

### 2. 👤 CRM de Clientes
- Ficha de cliente con datos de contacto
- Historial completo de sesiones y trabajos realizados
- Registro de fotos (antes y después por sesión)
- Notas médicas relevantes (alergias, condiciones de piel)
- Clasificación de clientes (nuevo, recurrente, VIP)
- Buscador y filtros avanzados

### 3. 🎨 Gestión de Artistas
- **Invitación por email**: el Founder invita artistas al estudio; el artista recibe un link para crear su cuenta
- **Estado de membresía**: pending (invitación enviada) → active → inactive
- Alta y edición del perfil del artista (bio, especialidades, estilos, avatar)
- Configuración de disponibilidad horaria y días de trabajo
- Visualización de agenda personal del artista
- Comisión porcentual configurable por el Founder para cada artista
- Dashboard individual: ingresos, sesiones y clientes del artista
- El Founder puede desactivar o remover artistas del estudio

### 4. 💳 Facturación y Pagos
- Registro de señas y pagos finales por turno
- Formas de pago: efectivo, transferencia, tarjeta, etc.
- Generación de comprobante de pago simple (PDF)
- Reporte diario / mensual de caja
- Cálculo automático de comisiones por artista

### 5. 🖼️ Portfolio Digital
- Galería pública del estudio con trabajos terminados
- Galería individual por artista
- Categorización por estilo (Blackwork, Realismo, Japonés, etc.)
- URL pública compartible con clientes
- Carga y gestión de imágenes desde el panel

### 6. 📦 Inventario de Insumos *(versión simplificada en MVP)*
- Registro de productos (tintas, agujas, films, cremas, etc.)
- Control de stock con alertas de bajo inventario
- Registro de compras/reposición de insumos
- Asociación de consumo de insumos por sesión

### 7. 📊 Reportes y Dashboard
- Dashboard principal con métricas clave del día/semana/mes
- Ingresos totales, sesiones realizadas, clientes nuevos
- Ranking de artistas por facturación
- Tasa de cancelación / ausentismo de clientes
- Exportación de reportes en CSV/PDF

---

## 🏗️ Arquitectura Técnica

> 📐 **Documento completo de arquitectura**: [`docs/architecture/README.md`](docs/architecture/README.md)
>
> El documento de arquitectura cubre en detalle: diagrama de capas, decisiones de ORM, multi-tenancy, autenticación, estructura de módulos del backend, modelo de datos y ADRs (Architecture Decision Records).

### Stack Tecnológico

```
┌─────────────────────────────────────────┐
│              FRONTEND                   │
│   Vite + React + TypeScript             │
│   TailwindCSS + shadcn/ui               │
│   React Query + Zustand                 │
│   React Router v6                       │
└─────────────────┬───────────────────────┘
                  │ REST / JSON API
┌─────────────────▼───────────────────────┐
│               BACKEND                   │
│   NestJS + TypeScript                   │
│   TypeORM + PostgreSQL                  │
│   JWT Auth + Passport.js                │
│   Multer (file uploads)                 │
│   Bull (job queues / notificaciones)    │
│   Swagger (API docs)                    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│           INFRAESTRUCTURA               │
│   PostgreSQL (DB principal)             │
│   Redis (caché + job queues)            │
│   AWS S3 / Cloudflare R2 (imágenes)     │
│   Docker + Docker Compose (desarrollo)  │
└─────────────────────────────────────────┘
```

### Estructura de Carpetas del Monorepo

```
negroni/
├── site/                       # Frontend (Vite + React)
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/         # Componentes reutilizables
│   │   │   ├── ui/             # shadcn/ui components
│   │   │   └── shared/         # Componentes de dominio compartidos
│   │   ├── features/           # Módulos por feature (agenda, clientes, etc.)
│   │   │   ├── agenda/
│   │   │   ├── clients/
│   │   │   ├── artists/
│   │   │   ├── billing/
│   │   │   ├── portfolio/
│   │   │   ├── inventory/
│   │   │   └── reports/
│   │   ├── hooks/              # Custom React hooks
│   │   ├── lib/                # Configuración (axios, react-query, etc.)
│   │   ├── pages/              # Vistas principales / rutas
│   │   ├── store/              # Estado global (Zustand)
│   │   ├── types/              # Tipos TypeScript compartidos
│   │   └── utils/              # Funciones utilitarias
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── api/                        # Backend (NestJS)
│   ├── src/
│   │   ├── auth/               # Módulo de autenticación (JWT)
│   │   ├── users/              # Gestión de usuarios del sistema
│   │   ├── studios/            # Multi-tenant: studios
│   │   ├── artists/            # Artistas del estudio
│   │   ├── clients/            # CRM de clientes
│   │   ├── appointments/       # Turnos y agenda
│   │   ├── billing/            # Pagos, señas, comprobantes
│   │   ├── portfolio/          # Portfolio y galería
│   │   ├── inventory/          # Inventario de insumos
│   │   ├── reports/            # Reportes y analytics
│   │   ├── notifications/      # Emails y recordatorios
│   │   ├── uploads/            # Gestión de archivos
│   │   ├── common/             # Guards, decorators, interceptors, pipes
│   │   ├── config/             # Configuración del entorno
│   │   ├── database/           # Migraciones y seeders
│   │   └── main.ts
│   ├── test/
│   ├── nest-cli.json
│   └── package.json
│
├── docker-compose.yml          # Entorno local completo
├── .env.example
├── README.md
└── negroni.code-workspace
```

---

## 🗄️ Modelo de Datos Principal (MVP)

### Entidades Clave

```
Studio (tenant)
├── id, name, slug, email, phone, address, logo_url
├── founder_id (FK → User)          ← dueño y administrador del estudio
├── plan (free | pro | enterprise)
└── created_at, updated_at

User
├── id, email, password_hash, full_name
├── role: founder | artist           ← founder: crea/gestiona el estudio
└── created_at, updated_at

StudioMembership                     ← relación entre User(artista) y Studio
├── id, studio_id (FK → Studio), user_id (FK → User)
├── role: artist                     ← extensible a manager/receptionist en el futuro
├── status: pending | active | inactive
├── commission_pct                   ← comisión configurada por el Founder
├── invited_by (FK → User)           ← referencia al Founder que invitó
├── invited_at, joined_at
└── created_at, updated_at

ArtistProfile
├── id, user_id (FK → User), bio, styles[], avatar_url
└── is_active

Client
├── id, studio_id (FK), full_name, email, phone
├── birthdate, medical_notes, tags[], classification
└── created_at

Appointment
├── id, studio_id, artist_id, client_id
├── scheduled_at, duration_min, description, reference_images[]
├── status: pending | confirmed | in_progress | completed | cancelled
├── deposit_amount, total_amount, notes
└── created_at, updated_at

Payment
├── id, appointment_id, amount, method
├── method: cash | transfer | card | crypto
└── paid_at, notes

PortfolioItem
├── id, artist_id, studio_id, image_url, title
├── style, tags[], is_public
└── created_at

InventoryItem
├── id, studio_id, name, category, quantity, unit
├── low_stock_threshold, cost_per_unit
└── updated_at
```

---

## 🔐 Multi-Tenancy y Seguridad

- **Arquitectura multi-tenant**: cada studio tiene su propio espacio de datos aislado por `studio_id`.
- **Autenticación**: JWT con refresh tokens. Sesiones seguras y expiración configurable.
- **Autorización**: RBAC (Role-Based Access Control) con 2 roles base en MVP: `founder` y `artist`.
  - El `founder` es identificado en `Studio.founder_id` y tiene permisos totales sobre su tenant.
  - El `artist` opera dentro del estudio únicamente si tiene una `StudioMembership` con `status: active`.
  - Extensible a `manager` y `receptionist` en fases posteriores.
- **Invitaciones seguras**: los links de invitación son tokens firmados con expiración de 72hs.
- **Validación**: todos los inputs validados con `class-validator` en NestJS y `Zod` en el frontend.
- **Rate limiting**: protección contra abuso de API con throttling por IP y usuario.
- **Passwords**: hash con `bcrypt` (salt rounds: 12).

---

## 💰 Modelo de Negocio (SaaS)

### Planes

| Plan | Precio (ARS/mes) | Artistas | Almacenamiento | Funciones |
|---|---|---|---|---|
| **Free** | $0 | 1 | 500 MB | Agenda + CRM básico |
| **Pro** | $12.000 | Hasta 5 | 5 GB | Todo lo anterior + Portfolio + Inventario + Reportes |
| **Studio** | $25.000 | Hasta 15 | 20 GB | Todo + Notificaciones + API access |
| **Enterprise** | A convenir | Ilimitados | Ilimitado | Todo + soporte dedicado + onboarding |

### Métricas objetivo MVP (mes 6)
- 🎯 50 estudios activos en plan Free
- 🎯 15 estudios en plan pago (Pro / Studio)
- 🎯 MRR objetivo: $375.000 ARS (~$300 USD)
- 🎯 Churn mensual < 5%
- 🎯 NPS > 50

---

## 🗺️ Roadmap

### ⚪ Fase 0 — Landing & Presencia SaaS *(Pre-lanzamiento)*
> El primer punto de contacto con el mercado. Antes de tener producto, necesitamos validar interés y capturar leads.

- [ ] **Hero page** con propuesta de valor clara: "Gestiona tu estudio de tattoo desde un solo lugar"
- [ ] Sección de **características principales** (agenda, CRM, portfolio, reportes)
- [ ] Sección de **planes y precios** con CTA de registro
- [ ] Sección de **testimonios / social proof** (placeholder para MVP)
- [ ] **Formulario de registro early access** (email + nombre del estudio)
- [ ] Página de **login / sign up** para acceso a la app
- [ ] Sección de **FAQ** orientada a dueños de estudios
- [ ] Footer con links legales (términos, privacidad) y redes sociales
- [ ] **SEO básico**: meta tags, OG tags, sitemap, favicon
- [ ] Integración con herramienta de analytics (Plausible / GA4)
- [ ] Dominio y deploy en producción (Vercel / Netlify)

### 🟢 Fase 1 — Setup & Fundaciones *(Mes 1)*
- [x] Definición de producto y especificaciones
- [ ] Setup del monorepo (Vite + React / NestJS)
- [ ] Configuración de entorno Docker
- [ ] Diseño del modelo de datos y migraciones iniciales
- [ ] Sistema de autenticación (registro, login, JWT)
- [ ] Estructura base del frontend (router, layout, auth guards)

### 🟡 Fase 2 — MVP Core *(Mes 2-3)*
- [ ] Módulo de Gestión de Artistas
- [ ] Módulo de CRM de Clientes
- [ ] Módulo de Agenda y Turnos (CRUD completo)
- [ ] Módulo de Facturación básica (señas y pagos)
- [ ] Dashboard con métricas principales

### 🟠 Fase 3 — Enriquecimiento *(Mes 4)*
- [ ] Módulo de Portfolio Digital (galería pública)
- [ ] Módulo de Inventario simplificado
- [ ] Reportes exportables (CSV/PDF)
- [ ] Notificaciones por email (recordatorio de turnos)
- [ ] Landing page pública del estudio (perfil público del estudio para compartir con clientes)

### 🔵 Fase 4 — Crecimiento *(Mes 5-6)*
- [ ] Sistema de planes y billing (Stripe / MercadoPago)
- [ ] Notificaciones WhatsApp (Twilio / Waha)
- [ ] App móvil (React Native o PWA)
- [ ] Integración con Instagram (sincronización de portfolio)
- [ ] Onboarding guiado para nuevos estudios

---

## 🛠️ Guía de Desarrollo

### Requisitos previos

- Node.js >= 20.x
- pnpm >= 9.x *(package manager recomendado)*
- Docker & Docker Compose
- PostgreSQL 16 (o usar el contenedor de Docker)

### Levantar el entorno local

```bash
# Clonar el repositorio
git clone https://github.com/britez/negroni.git
cd negroni

# Levantar servicios (PostgreSQL + Redis)
docker-compose up -d

# Instalar dependencias del backend
cd api && pnpm install

# Configurar variables de entorno
cp .env.example .env

# Correr migraciones
pnpm run migration:run

# Iniciar el backend en modo desarrollo
pnpm run start:dev

# En otra terminal, instalar dependencias del frontend
cd ../site && pnpm install

# Iniciar el frontend en modo desarrollo
pnpm run dev
```

### Acceso local

| Servicio | URL |
|---|---|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Swagger Docs | http://localhost:3000/api/docs |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

---

## 📦 Convenciones de Código

### Git Flow
- `main` → producción estable
- `develop` → integración continua
- `feature/nombre-feature` → nuevas funcionalidades
- `fix/descripcion` → correcciones de bugs
- `chore/descripcion` → tareas de mantenimiento

### Commits (Conventional Commits)
```
feat(agenda): agregar vista de calendario semanal
fix(auth): corregir expiración de refresh token
chore(deps): actualizar dependencias de NestJS
docs(readme): actualizar guía de instalación
```

### Nomenclatura
- **Archivos**: `kebab-case` para todo
- **Componentes React**: `PascalCase`
- **Funciones/variables**: `camelCase`
- **Constantes globales**: `UPPER_SNAKE_CASE`
- **Endpoints API**: `/api/v1/resource` (plural, kebab-case)

---

## 🧪 Testing

### Backend (NestJS)
- **Unit tests**: Jest para servicios y lógica de negocio
- **Integration tests**: supertest para endpoints
- **Coverage mínimo**: 70%

### Frontend (React)
- **Unit tests**: Vitest + Testing Library
- **E2E**: Playwright para flujos críticos (login, crear turno, registrar pago)

---

## 👨‍💻 Equipo

| Rol | Responsabilidad |
|---|---|
| **Product Owner** | Definición de producto, priorización del backlog, validación con usuarios |
| **Tech Lead / Backend** | Arquitectura NestJS, modelo de datos, APIs, infraestructura |
| **Frontend Developer** | UI/UX con React, integración con API, accesibilidad |
| **Designer** | Sistema de diseño, wireframes, identidad visual de Negroni |

---

## 📄 Licencia

Propietario y confidencial — © 2026 Negroni. Todos los derechos reservados.

---

> *"El tatuaje es arte permanente. La gestión de tu estudio también debería serlo."*
> — Negroni Team
