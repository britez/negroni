# be-init — US-110 Disponibilidad del Estudio

## Contexto del proyecto

| Variable     | Valor          | Fuente                                      |
|--------------|----------------|---------------------------------------------|
| stack        | nodejs-ts      | package.json + tsconfig.json detectados     |
| framework    | NestJS         | @nestjs/* en dependencies                   |
| orm          | MikroORM       | mikro-orm.config.ts + @mikro-orm/core       |
| pattern      | hexagonal      | domain/ + application/ + infrastructure/    |
| api_style    | rest           | Rutas REST en controllers existentes        |
| test_runner  | jest           | scripts.test = "jest" + jest ^29.5.0        |
| stack_skill  | disponible     | ~/.claude/skills/stack/nodejs-ts.MD         |

## Historia a implementar

**US-110 — Disponibilidad del Estudio**
- Estimación BE: 5 puntos
- Depende de: US-101 (auth), US-103 (AppLayout)
- Habilita: US-109 (Agenda y Turnos)

## Secciones consumidas (BE scope)

- Historia: objetivo y contexto de producto
- Criterios de Aceptación: 8 criterios (todos con impacto backend)
- Tareas — Backend: entidad dominio, ORM, use cases, controller, módulos, testing
- Notas técnicas: HH:mm strings en DB, cálculo de bloques en dominio
- Definición de Terminado: ítems de backend (DoD parcial — FE excluido)

## Secciones ignoradas (corresponden al FE-AGENT)

- Tareas — Frontend (estructura feature, hooks, componentes, página y ruta — 4 secciones / ~15 tareas)
- Tipos frontend en site/src/types/studio.ts

## Contratos que deberá consumir el FE-AGENT

Una vez implementado el backend, el FE-AGENT necesita:
- `GET /api/v1/studios/:studioId/availability` — para precargar el formulario (no está en el US, probablemente necesario)
- `PUT /api/v1/studios/:studioId/availability` — para guardar configuración
- `GET /api/v1/studios/:studioId/availability/blocks?date=YYYY-MM-DD` — para consultar bloques

## Estructura hexagonal existente en studios

```
domain/studios/
  studio.entity.ts
  studio.exceptions.ts
  studio.repository.port.ts

application/studios/
  (use cases a detectar)

infrastructure/studios/
  http/studios.controller.ts
  persistence/
    entities/
    mikroorm-studio.repository.ts
    studio.mapper.ts
```

## Criterios de aceptación — backend

1. Configurar días de la semana habilitados
2. Configurar franja horaria apertura/cierre por día
3. Configurar duración por defecto del bloque (15/30/60/90/120 min)
4. Endpoint retorna bloques disponibles para una fecha
5. Bloques calculados restando appointments agendados
6. Considera durationMin del appointment (sin solapamientos)
7. Sin configuración → endpoint retorna [] (no error)
8. Actualizar config no afecta appointments existentes
