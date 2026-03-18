# US-114 — Reportes MVP

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend
> **Estimación:** 6 puntos (BE: 3 · FE: 3)
> **Prioridad:** 🟠 Alta
> **Depende de:** US-109 (datos de turnos), US-111 (datos de pagos), US-105/106 (datos de artistas)
> **Habilita:** nada en v1 — módulo standalone para el founder

---

## Historia

**Como** founder del estudio,
**quiero** ver un resumen de las métricas clave del negocio (artistas activos, turnos y volumen de transacciones),
**para** tener visibilidad de la salud del estudio sin tener que revisar cada módulo por separado.

---

## Contexto de Producto

> El scope de reportes en v1 está cerrado por el PO (OQ-08 resuelta): **cantidad de artistas activos, cantidad de estudios activos en la plataforma y volumen de transacciones**. No hay reportes de rentabilidad por artista ni análisis avanzados en v1.
>
> Los KPIs del dashboard (US-104) mostraban mock data — en esta US se conectan los KPIs del dashboard a datos reales del API. Además, se agrega una página de reportes dedicada con filtros de período.
>
> **Audiencia:** solo el founder. Los artistas no tienen acceso a reportes del estudio.

---

## Criterios de Aceptación

1. El founder puede ver los siguientes KPIs del estudio:
   - Cantidad de artistas activos en el estudio
   - Total de turnos del período seleccionado
   - Volumen de transacciones del período (suma de pagos registrados)
2. El founder puede filtrar los reportes por período: última semana, último mes, últimos 3 meses, todo el tiempo.
3. El dashboard (US-104) muestra los KPIs conectados a datos reales (no mock data).
4. Los reportes son solo visibles para el founder — los artistas que accedan a `/reportes` reciben 403.
5. Si no hay datos para el período seleccionado, se muestran los KPIs en cero (sin error).

---

## Tareas — Backend

### Nuevo Use Case: `GetStudioReportUseCase`

- [ ] Crear `application/studios/use-cases/get-studio-report.use-case.ts`:
  - Input: `{ studioId: string; from: Date; to: Date; requesterId: string }`
  - Validar que `requesterId` es founder → 403 si no
  - Consultar:
    - `activeArtistsCount`: COUNT de `studio_membership` donde `studioId` y `status = 'active'` y `role = 'artist'`
    - `appointmentsCount`: COUNT de `appointment` donde `studioId` y `scheduledAt BETWEEN from AND to`
    - `transactionsTotal`: SUM de `payment.amount` donde el appointment pertenece al studio y `createdAt BETWEEN from AND to`
  - Retornar el resumen

### Nuevo endpoint en `StudiosController`

- [ ] `GET /studios/:studioId/reports?from=YYYY-MM-DD&to=YYYY-MM-DD`:
  ```ts
  @Get(':studioId/reports')
  @UseGuards(JwtGuard, StudioContextGuard)
  getReport(
    @Param('studioId') studioId: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.getStudioReportUseCase.execute({
      studioId,
      from: new Date(from),
      to: new Date(to),
      requesterId: user.sub,
    });
  }
  ```

### Conectar Dashboard (US-104)

- [ ] El dashboard ya tiene un endpoint `GET /studios/:studioId/dashboard` (o los KPIs se obtienen del mismo `/reports`). Verificar que los KPIs del dashboard usan el mismo use case o un subset.
- [ ] Si el dashboard usa mock data en el backend → conectar al `GetStudioReportUseCase` con `from: inicio del mes, to: hoy`

### Testing

- [ ] `GetStudioReportUseCase`:
  - ✅ Founder con datos en el período → retorna counts y suma correctos
  - ✅ Período sin datos → retorna ceros (no error)
  - ✅ Artista intenta acceder → `ForbiddenException`
  - ✅ `from > to` → `BadRequestException`

---

## Contrato de API

```
GET /api/v1/studios/:studioId/reports?from=2026-04-01&to=2026-04-30
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": {
    "period": {
      "from": "2026-04-01",
      "to": "2026-04-30"
    },
    "activeArtistsCount": 3,
    "appointmentsCount": 24,
    "transactionsTotal": 480000
  }
}

→ 403 Forbidden  (artista intenta acceder)
{ "error": "FORBIDDEN", "message": "Solo el founder puede acceder a los reportes del estudio." }
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/reports/
├── components/
│   ├── kpi-card.tsx                  ← card de KPI con ícono, valor y label
│   ├── period-selector.tsx           ← selector de período (semana/mes/trimestre/todo)
│   └── reports-empty-state.tsx       ← estado cuando no hay datos en el período
├── hooks/
│   └── use-studio-report.ts          ← useQuery: GET /reports?from=&to=
└── utils/
    └── date-ranges.ts                ← helpers para calcular from/to según período
```

### Tipos

- [ ] Crear `site/src/types/reports.ts`:
  ```ts
  export type ReportPeriod = 'week' | 'month' | 'quarter' | 'all';

  export interface StudioReport {
    period: { from: string; to: string };
    activeArtistsCount: number;
    appointmentsCount: number;
    transactionsTotal: number;
  }
  ```

### Hooks

- [ ] `use-studio-report.ts`:
  - `useQuery({ queryKey: ['studio-report', studioId, from, to], ... })`
  - Acepta `period: ReportPeriod` y calcula `from`/`to` internamente via `date-ranges.ts`

### Componentes

- [ ] `kpi-card.tsx`:
  - Props: `{ label: string; value: string | number; icon: ReactNode; description?: string }`
  - Diseño consistente con las cards del dashboard (US-104)

- [ ] `period-selector.tsx`:
  - Tabs o SegmentedControl: "Esta semana" / "Este mes" / "Últimos 3 meses" / "Todo"
  - Al cambiar período → re-fetches el report

- [ ] `reports-empty-state.tsx`:
  - "No hay actividad registrada en este período."

### Conectar Dashboard a datos reales

- [ ] Actualizar `site/src/pages/dashboard-page.tsx` (US-104):
  - Reemplazar mock data por `useStudioReport` con período = mes actual
  - Los KPIs del dashboard son un subset del report completo

### Página y ruta

- [ ] `site/src/pages/reports-page.tsx`:
  - Header: título "Reportes"
  - `PeriodSelector` arriba
  - Grid de 3 `KpiCard`: artistas activos, turnos del período, total cobrado
  - Nota: "Los reportes muestran la actividad del estudio para el período seleccionado."

- [ ] Agregar ruta en `App.tsx`: `{ path: '/reportes', element: <ReportsPage /> }`
- [ ] Actualizar `utils/nav-items.ts` — habilitar Reportes: `available: true`

---

## Notas técnicas

- Los KPIs del dashboard (US-104) eran mock data — esta US los conecta a datos reales. El cambio es solo en el frontend: el hook `useStudioReport` reemplaza los valores hardcodeados.
- `transactionsTotal` en ARS — formatear con separador de miles y símbolo `$` en la UI.
- En v1 no hay comparativas período-vs-período ni gráficas de líneas. Solo números absolutos.
- Los reportes son solo del estudio del usuario autenticado — no hay vistas multi-estudio en v1.
- El cálculo de `activeArtistsCount` no incluye al founder — solo artistas con `role: 'artist'` y `status: 'active'`.

---

## Definición de Terminado (DoD)

- [ ] `GET /studios/:studioId/reports` retorna los 3 KPIs para el período dado
- [ ] El endpoint retorna 403 cuando lo llama un artista
- [ ] Tests unitarios de `GetStudioReportUseCase` pasan en CI incluyendo el caso 403
- [ ] El dashboard (US-104) muestra datos reales en vez de mock data
- [ ] La ruta `/reportes` es accesible desde el sidebar solo para el founder
- [ ] `PeriodSelector` cambia los datos del report al seleccionar un período
- [ ] Los 3 KPIs se muestran correctamente formateados
- [ ] Estado vacío visible cuando no hay actividad en el período
