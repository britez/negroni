# US-108 — Registrar Deal Potencial (Nuevo Trabajo)

> **Fase:** 1 — Setup & Fundaciones  
> **Disciplinas:** Backend · Frontend · UX Writing  
> **Estimación:** 8 puntos (BE: 4 · FE: 3 · UX: 1)  
> **Prioridad:** 🔴 Crítica  
> **Depende de:** US-107 (cliente debe existir antes de registrar un trabajo)  
> **Habilita:** Agenda (Fase 2) — los turnos se agendarán dentro de un trabajo existente

---

## Historia

**Como** founder o artista del estudio,  
**quiero** registrar un nuevo trabajo de tatuaje para un cliente,  
**para** tener un registro del deal potencial desde el primer contacto, incluso antes de agendar una sesión.

---

## Contexto de Producto — Ciclo de Vida del Trabajo

> ⚡ **Diferenciador clave:** en Negroni, el tatuaje no empieza cuando se agenda un turno. Empieza cuando el cliente hace su primera consulta. El concepto de **TattooWork (Trabajo)** es la unidad central del negocio: puede tener múltiples sesiones (Appointments), un presupuesto propio, y —en el futuro— el cliente puede seguir su estado desde su propio portal.
>
> ```
> TattooWork lifecycle:
>
>   [draft]  ──► [quoted]  ──► [scheduled]  ──► [in_progress]  ──► [completed]
>                                                                 └──► [cancelled]
>
>   draft      = primera consulta registrada, sin presupuesto aún
>   quoted     = se entregó un presupuesto al cliente
>   scheduled  = hay al menos un turno agendado
>   in_progress = el primer turno ya empezó
>   completed  = el trabajo está finalizado y entregado
>   cancelled  = se canceló antes de completarse
> ```
>
> En Phase 1 se implementa el estado `draft` (alta del deal). Las transiciones de estado ocurren en fases siguientes.

---

## Criterios de Aceptación

1. Founder y artistas pueden registrar un nuevo trabajo desde la ficha de un cliente.
2. Los datos mínimos obligatorios son: `clientId`, `description` (qué tatuaje quiere).
3. El trabajo queda en estado `draft` (deal potencial) al crearse.
4. Se puede asignar un artista al trabajo (opcional en este punto).
5. Se pueden registrar: zona del cuerpo, estilo tatuaje, presupuesto estimado y sesiones estimadas.
6. El trabajo creado aparece en una lista "Trabajos" dentro de la ficha del cliente.
7. Si el artista registra el trabajo, queda automáticamente asignado como artista del trabajo.
8. El founder puede asignar cualquier artista activo del estudio.

---

## Nuevo Concepto de Dominio: `TattooWork`

> **¿Por qué no usar `Appointment` directamente?**
> Un `Appointment` requiere fecha y hora (`scheduledAt`). En una consulta inicial el cliente todavía no tiene fecha, solo una idea. `TattooWork` representa el proyecto de tatuaje completo; los `Appointment`s serán las sesiones dentro de ese proyecto (Fase 2).

### Entidad de dominio

```ts
// domain/tattoo-works/tattoo-work.entity.ts

export type TattooWorkStatus =
  | 'draft'
  | 'quoted'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type TattooStyle =
  | 'blackwork'
  | 'realismo'
  | 'japones'
  | 'neotradicional'
  | 'acuarela'
  | 'geometrico'
  | 'dotwork'
  | 'otro';

export class TattooWork extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public clientId: string,
    public artistId: string | undefined,  // asignado al registrar o luego
    public description: string,           // obligatorio: "¿qué quiere tatuar?"
    public bodyArea: string | undefined,  // "antebrazo derecho", "espalda alta", etc.
    public style: TattooStyle | undefined,
    public estimatedSessions: number | undefined,
    public estimatedBudget: number | undefined,
    public notes: string | undefined,     // notas internas del artista
    public status: TattooWorkStatus,
    public createdByUserId: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }

  transition(next: TattooWorkStatus): void {
    // validar transiciones permitidas (mismo patrón que Appointment)
  }
}
```

---

## Tareas — Backend

### Estructura (nueva bounded context)

```
api/src/
├── domain/tattoo-works/
│   ├── tattoo-work.entity.ts
│   ├── tattoo-work.repository.port.ts     ← IТattooWorkRepository + TATTOO_WORK_REPOSITORY
│   └── tattoo-work.exceptions.ts          ← TattooWorkNotFoundException
├── application/tattoo-works/
│   └── use-cases/
│       ├── create-tattoo-work.use-case.ts
│       └── find-tattoo-works-by-client.use-case.ts
└── infrastructure/tattoo-works/
    ├── http/
    │   ├── tattoo-works.controller.ts
    │   └── dto/
    │       └── create-tattoo-work.dto.ts
    └── persistence/
        ├── entities/
        │   └── tattoo-work-orm.entity.ts
        ├── tattoo-work.mapper.ts
        └── mikroorm-tattoo-work.repository.ts
```

### Entidad ORM

- [ ] Crear `TattooWorkOrmEntity` en `infrastructure/tattoo-works/persistence/entities/`:
  ```ts
  @Entity({ tableName: 'tattoo_work' })
  export class TattooWorkOrmEntity {
    @PrimaryKey({ type: 'uuid' }) id!: string;
    @Property() studioId!: string;
    @Property() clientId!: string;
    @Property({ nullable: true }) artistId?: string;
    @Property({ type: 'text' }) description!: string;
    @Property({ nullable: true }) bodyArea?: string;
    @Property({ nullable: true }) style?: string;
    @Property({ nullable: true }) estimatedSessions?: number;
    @Property({ type: 'decimal', nullable: true }) estimatedBudget?: number;
    @Property({ type: 'text', nullable: true }) notes?: string;
    @Enum({ items: () => ['draft','quoted','scheduled','in_progress','completed','cancelled'] })
    status: TattooWorkStatus = 'draft';
    @Property() createdByUserId!: string;
    @Property() createdAt!: Date;
    @Property({ onUpdate: () => new Date() }) updatedAt!: Date;
  }
  ```
- [ ] Registrar en `PersistenceModule.forFeature([..., TattooWorkOrmEntity])`
- [ ] Generar migración: `pnpm mikro-orm migration:create`

### Use Cases

- [ ] `CreateTattooWorkUseCase`:
  - Input: `{ studioId, clientId, artistId?, description, bodyArea?, style?, estimatedSessions?, estimatedBudget?, notes?, createdByUserId }`
  - Validar que el `clientId` pertenece al `studioId` → `ClientNotFoundException`
  - Si `artistId` proporcionado → validar que tiene membresía `active` en el estudio → `ArtistProfileNotFoundException`
  - Si no `artistId` y el creador es artista → asignar `artistId = requester.artistProfileId`
  - Crear `TattooWork` con `status: 'draft'`
  - Devolver el trabajo creado

- [ ] `FindTattooWorksByClientUseCase`:
  - Input: `{ clientId: string; studioId: string }`
  - Devolver todos los trabajos del cliente ordenados por `createdAt DESC`

### Repository port

```ts
// domain/tattoo-works/tattoo-work.repository.port.ts
export const TATTOO_WORK_REPOSITORY = Symbol('ITattooWorkRepository');

export interface ITattooWorkRepository {
  save(work: TattooWork): Promise<TattooWork>;
  findByClient(clientId: string, studioId: string): Promise<TattooWork[]>;
  findById(id: string): Promise<TattooWork | null>;
}
```

### Controlador

```ts
// infrastructure/tattoo-works/http/tattoo-works.controller.ts
@ApiTags('tattoo-works')
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard, StudioContextGuard)
@Controller('studios/:studioId/clients/:clientId/works')
export class TattooWorksController {
  @Post()
  create(
    @Param('studioId') studioId: string,
    @Param('clientId') clientId: string,
    @Body() dto: CreateTattooWorkDto,
    @CurrentUser() user: JwtPayload,
  ) { ... }

  @Get()
  findAll(
    @Param('studioId') studioId: string,
    @Param('clientId') clientId: string,
  ) { ... }
}
```

> La ruta anidada `clients/:clientId/works` refleja la relación jerárquica: un trabajo pertenece a un cliente.

### DTO

- [ ] `CreateTattooWorkDto`:
  ```ts
  export class CreateTattooWorkDto {
    @IsString() @IsNotEmpty() description!: string;
    @IsOptional() @IsUUID() artistId?: string;
    @IsOptional() @IsString() bodyArea?: string;
    @IsOptional() @IsEnum(TattooStyle) style?: TattooStyle;
    @IsOptional() @IsInt() @Min(1) @Max(20) estimatedSessions?: number;
    @IsOptional() @IsNumber() @Min(0) estimatedBudget?: number;
    @IsOptional() @IsString() notes?: string;
  }
  ```

### Módulos

- [ ] Registrar `CreateTattooWorkUseCase` y `FindTattooWorksByClientUseCase` en `ApplicationModule`
- [ ] Registrar `{ provide: TATTOO_WORK_REPOSITORY, useClass: MikroOrmTattooWorkRepository }` en `PersistenceModule`
- [ ] Registrar `TattooWorksController` en `InfrastructureModule`

### Testing

- [ ] `CreateTattooWorkUseCase`:
  - ✅ Deal con solo `description` → status `draft`
  - ✅ Deal con `artistId` válido → asignado correctamente
  - ✅ Deal creado por artista sin `artistId` → se auto-asigna
  - ✅ `clientId` de otro estudio → `ClientNotFoundException`
  - ✅ `artistId` sin membresía activa → `ArtistProfileNotFoundException`

---

## Contrato de API

```
POST /api/v1/studios/:studioId/clients/:clientId/works
Authorization: Bearer <accessToken>

Body:
{
  "description": "Quiere un dragón japonés en el antebrazo",
  "bodyArea": "antebrazo derecho",
  "style": "japones",
  "estimatedSessions": 3,
  "estimatedBudget": 45000,
  "artistId": "uuid-del-artista",       // opcional
  "notes": "Tiene piel sensible, consultar dermatólogo antes"  // opcional
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "clientId": "uuid",
    "artistId": "uuid",
    "description": "Quiere un dragón japonés en el antebrazo",
    "bodyArea": "antebrazo derecho",
    "style": "japones",
    "estimatedSessions": 3,
    "estimatedBudget": 45000,
    "notes": "Tiene piel sensible, consultar dermatólogo antes",
    "status": "draft",
    "createdByUserId": "uuid",
    "createdAt": "2026-03-08T12:00:00Z"
  }
}
```

```
GET /api/v1/studios/:studioId/clients/:clientId/works
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": [
    {
      "id": "uuid",
      "description": "Dragón japonés en el antebrazo",
      "status": "draft",
      "artistId": "uuid",
      "estimatedBudget": 45000,
      "estimatedSessions": 3,
      "createdAt": "2026-03-08T12:00:00Z"
    }
  ]
}
```

---

## Tareas — Frontend

### Estructura de la feature (extiende US-107)

```
site/src/features/clients/
├── components/
│   ├── client-card.tsx                  ← US-107
│   ├── client-form.tsx                  ← US-107
│   ├── clients-empty-state.tsx          ← US-107
│   ├── linked-account-badge.tsx         ← US-107
│   ├── tattoo-work-form.tsx             ← nuevo US-108
│   ├── tattoo-work-card.tsx             ← nuevo US-108
│   ├── tattoo-work-status-badge.tsx     ← nuevo US-108
│   └── tattoo-works-empty-state.tsx     ← nuevo US-108
└── hooks/
    ├── use-clients.ts                   ← US-107
    ├── use-create-client.ts             ← US-107
    ├── use-tattoo-works.ts              ← nuevo US-108: GET /clients/:id/works
    └── use-create-tattoo-work.ts        ← nuevo US-108: POST
```

### Tipos

- [ ] Agregar a `site/src/types/client.ts`:
  ```ts
  export type TattooWorkStatus = 'draft' | 'quoted' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  export type TattooStyle = 'blackwork' | 'realismo' | 'japones' | 'neotradicional' | 'acuarela' | 'geometrico' | 'dotwork' | 'otro';

  export interface TattooWork {
    id: string;
    studioId: string;
    clientId: string;
    artistId: string | undefined;
    description: string;
    bodyArea: string | undefined;
    style: TattooStyle | undefined;
    estimatedSessions: number | undefined;
    estimatedBudget: number | undefined;
    notes: string | undefined;
    status: TattooWorkStatus;
    createdByUserId: string;
    createdAt: string;
  }
  ```

### Schema de validación

- [ ] Agregar a `features/clients/schemas.ts`:
  ```ts
  export const createTattooWorkSchema = z.object({
    description: z.string().min(5, 'Describí el trabajo (mín. 5 caracteres)'),
    bodyArea: z.string().optional(),
    style: z.enum(['blackwork','realismo','japones','neotradicional','acuarela','geometrico','dotwork','otro']).optional(),
    estimatedSessions: z.number().int().min(1).max(20).optional(),
    estimatedBudget: z.number().min(0).optional(),
    artistId: z.string().uuid().optional(),
    notes: z.string().optional(),
  });
  ```

### Hooks

- [ ] `use-tattoo-works.ts`:
  - `useQuery({ queryKey: ['tattoo-works', clientId], ... })`

- [ ] `use-create-tattoo-work.ts`:
  - `useMutation` → POST
  - `onSuccess`: invalidar `['tattoo-works', clientId]` + cerrar modal + toast "Trabajo registrado"

### Componentes

- [ ] `tattoo-work-status-badge.tsx`:
  - Props: `{ status: TattooWorkStatus }`
  - Labels y colores:
    - `draft` → gris / "Consulta"
    - `quoted` → azul / "Presupuestado"
    - `scheduled` → amarillo / "Turno agendado"
    - `in_progress` → violeta / "En proceso"
    - `completed` → verde / "Terminado"
    - `cancelled` → rojo / "Cancelado"

- [ ] `tattoo-work-card.tsx`:
  - Props: `{ work: TattooWork }`
  - Muestra: descripción (truncada a 2 líneas), `TattooWorkStatusBadge`, zona corporal + estilo (chips), presupuesto estimado, sesiones estimadas, fecha de alta
  - Layout compacto horizontal para listar varios trabajos en la ficha del cliente

- [ ] `tattoo-work-form.tsx`:
  - React Hook Form + `zodResolver(createTattooWorkSchema)`
  - Campo `description` (textarea, autofocus)
  - Campo `bodyArea` (text libre, placeholder: "ej: antebrazo derecho")
  - Campo `style` (select con opciones del enum)
  - Campo `estimatedSessions` (number, "¿Cuántas sesiones estimás?")
  - Campo `estimatedBudget` (number, "Presupuesto estimado en $")
  - Campo `artistId` (select de artistas del estudio, solo si el usuario es founder)
  - Campo `notes` (textarea, "Notas internas del artista — el cliente no las ve")
  - Botón "Registrar trabajo"

- [ ] `tattoo-works-empty-state.tsx`:
  - "Este cliente todavía no tiene trabajos registrados" + CTA "Registrar el primer trabajo"

### Integración en la ficha del cliente

- [ ] `site/src/pages/client-detail-page.tsx` (nueva página):
  - Muestra los datos del cliente en el header (nombre, email, phone, tags, badge vinculado)
  - Sección "Trabajos" con lista de `TattooWorkCard` o `TattooWorksEmptyState`
  - Botón flotante o en header "Nuevo trabajo" que abre modal con `TattooWorkForm`
  - Ruta: `/clientes/:id`

- [ ] Agregar ruta en `App.tsx`:
  ```tsx
  { path: '/clientes/:id', element: <ClientDetailPage /> }
  ```

- [ ] Actualizar `ClientCard` (US-107) para que el click navegue a `/clientes/:id`

---

## Tareas — UX Writing

### Formulario de nuevo trabajo

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Título | "Nuevo trabajo" | "Registrar trabajo" |
| Subtítulo | — | "Capturá la idea del cliente antes de que se enfríe. Podés completar los detalles después." |

  > **Nota UX Writing:** el borrador usaba "Registrar consulta / nuevo trabajo" — la barra diagonal en un título de modal es ambigua y hace dudar al usuario sobre qué está haciendo. Se unifica en "Registrar trabajo". El subtítulo anterior decia "para no perder el deal" — se reemplaza "deal" (anglicismo) por una frase que captura la urgencia sin tecnicismos.
| Label description | "Descripción" | "¿Qué quiere tatuar?" |
| Placeholder description | "Descripción del tatuaje" | "Ej: quiere un dragón japonés en el antebrazo, con colores vibrantes" |
| Label bodyArea | "Zona" | "Zona del cuerpo" |
| Placeholder bodyArea | — | "Ej: antebrazo derecho, espalda alta" |
| Label style | "Estilo" | "Estilo de tatuaje" |
| Label estimatedSessions | "Sesiones" | "Sesiones estimadas" |
| Hint estimatedSessions | — | "¿Cuántas sesiones creés que va a llevar el trabajo?" |
| Label estimatedBudget | "Precio" | "Presupuesto estimado" |
| Hint estimatedBudget | — | "Monto orientativo. Podés ajustarlo cuando definas el precio final con el cliente." |
| Label notes | "Notas" | "Notas internas" |
| Hint notes | — | "Solo el equipo del estudio puede ver esto. El cliente no puede ver estas notas." |
| CTA | "Guardar" | "Registrar trabajo" |

### Estados del badge

| Estado | ✅ Label en UI |
|---|---|
| `draft` | "Consulta" |
| `quoted` | "Presupuestado" |
| `scheduled` | "Turno agendado" |
| `in_progress` | "En proceso" |
| `completed` | "Terminado" |
| `cancelled` | "Cancelado" |

### Toast de éxito

| ❌ No usar | ✅ Usar |
|---|---|
| "Work created." | "Trabajo registrado. Cuando estén listos, agendá el primer turno desde la ficha del cliente." |

---

## Notas técnicas

- **Ruta anidada**: el controller usa `studios/:studioId/clients/:clientId/works`. Esto refleja la jerarquía correcta del dominio y simplifica el filtrado por tenant.
- **TattooStyle enum**: los valores se almacenan en inglés en la DB, las labels en español son solo en la UI. Agregar el mapeo en `types/client.ts`.
- **Presupuesto**: se almacena como `decimal` en la DB — en la UI mostrar con separador de miles (ARS por defecto en Phase 1).
- **Artista asignado**: en Phase 1, un artista que crea el deal se auto-asigna. El founder puede elegir el artista desde el selector. En Phase 2 habrá reasignación.
- **Imágenes de referencia**: el cliente suele traer imágenes de lo que quiere. En Phase 1 se captura como texto descriptivo (`description` + `notes`). La carga de imágenes se implementa en Phase 3 junto con el portfolio.
- **`TattooWork` vs `Appointment`**: la relación es `TattooWork 1 ── N Appointment`. Un trabajo puede tener múltiples sesiones. En Phase 2, al agendar el primer turno se transicionará el status de `draft` a `scheduled` automáticamente.

---

## Definición de Terminado (DoD)

- [ ] La entidad `TattooWork` existe en el modelo de datos (migración aplicada)
- [ ] `POST /studios/:studioId/clients/:clientId/works` crea un deal con `status: draft`
- [ ] `GET /studios/:studioId/clients/:clientId/works` devuelve los trabajos del cliente
- [ ] Las validaciones de `clientId` y `artistId` cross-tenant funcionan correctamente
- [ ] La ruta `/clientes/:id` muestra la ficha del cliente con la sección de trabajos
- [ ] El formulario `TattooWorkForm` se puede completar y enviar
- [ ] El `TattooWorkStatusBadge` muestra "Consulta" para deals en estado `draft`
- [ ] El empty state tiene CTA que abre el formulario
- [ ] Al crear el deal, la lista se actualiza sin recargar la página
- [ ] Tests de `CreateTattooWorkUseCase` pasan en CI
