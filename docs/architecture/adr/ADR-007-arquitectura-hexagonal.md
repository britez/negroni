# ADR-007: Arquitectura Hexagonal (Ports & Adapters) para el backend

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

Al iniciar el scaffold del backend (`api/`) necesitamos definir cómo organizamos el código internamente dentro de cada módulo NestJS. Las alternativas principales eran:

- **Arquitectura en capas clásica**: `controller → service → repository` (el default de NestJS)
- **CQRS puro**: commands/queries con event sourcing
- **Arquitectura hexagonal / Clean Architecture**: `domain / application / infrastructure` con ports & adapters

## Decisión

Adoptar **Arquitectura Hexagonal / Clean Architecture** con tres capas explícitas por módulo de dominio: `domain/`, `application/`, `infrastructure/`.

La **Regla de Dependencia** es no negociable: las capas internas no importan las externas.

```
infrastructure → application → domain
(ninguna flecha apunta hacia afuera del dominio)
```

## Motivos

1. **Testeabilidad**: los Use Cases son clases simples con dependencias inyectadas como interfaces (`IAppointmentRepository`). Los tests unitarios no levantan BD ni NestJS; solo mockean los repository ports. Esto es crítico para alcanzar el 70% de coverage objetivo con tests rápidos.

2. **Separación de preocupaciones**: la regla de negocio "un turno completado no puede cancelarse" vive en el dominio, no mezclada con la serialización HTTP ni la persistencia SQL.

3. **Intercambiabilidad de adaptadores**: si en el futuro se migra de MikroORM a otra solución, o se agrega un adaptador GraphQL además del REST, solo cambia la capa de infraestructura. Los use cases no se modifican.

4. **Legibilidad del dominio**: leer `CreateAppointmentUseCase.execute()` describe la operación completa de negocio sin ruido de infraestructura.

5. **Escala del equipo**: la estructura predecible `domain / application / infrastructure` por módulo reduce el tiempo de onboarding de nuevos desarrolladores. Cada módulo es un microcosmos autónomo.

6. **Preparación para complejidad**: el ERP tiene lógica de negocio no trivial (ciclo de vida de turnos con estados, comisiones por artista, multi-tenancy, portfolio) que crece en cada fase del roadmap. Una arquitectura en capas clásica tiende a producir "fat services" a medida que la lógica crece.

## Estructura por módulo

```
<módulo>/
├── domain/                       ← Capa 1: sin dependencias externas
│   ├── <entidad>.entity.ts       ← Clase TypeScript pura con comportamiento
│   ├── <value-object>.vo.ts      ← Value Objects inmutables
│   ├── <entidad>.repository.port.ts  ← Interfaz (port) de persistencia
│   └── <entidad>.exceptions.ts
│
├── application/                  ← Capa 2: orquesta dominio
│   └── use-cases/
│       ├── create-<entidad>.use-case.ts
│       ├── update-<entidad>.use-case.ts
│       └── ...
│
└── infrastructure/               ← Capa 3: adaptadores
    ├── http/                     ← Adaptadores de entrada
    │   ├── <entidad>.controller.ts
    │   └── dto/
    └── persistence/              ← Adaptadores de salida
        ├── entities/
        │   └── <entidad>-orm.entity.ts  ← ORM entity (con decoradores MikroORM)
        ├── <entidad>.mapper.ts
        └── mikroorm-<entidad>.repository.ts
```

> ⚠️ Las **ORM Entities** son distintas de las **Domain Entities**. Las primeras contienen decoradores de MikroORM y viven en `infrastructure/persistence/entities/`. Las segundas son clases TypeScript puras en `domain/`.

## Trade-offs asumidos

| Trade-off | Mitigación |
|---|---|
| Mayor cantidad de archivos y clases que un CRUD directo | La estructura predecible compensa; el IDE navega bien |
| Los Mappers `Domain ↔ ORM ↔ DTO` son código adicional | Generables con snippets/templates; claridad > brevedad |
| Overhead en módulos simples (ej: inventory CRUD) | En módulos puramente CRUD se puede simplificar el use case a un thin wrapper |

## Consecuencias

- Convención de naming: `IXxxRepository` para ports, `MikroOrmXxxRepository` para implementaciones, `XxxUseCase` para casos de uso.
- El binding puerto → implementación se declara en el `XxxModule` via `{ provide: XXX_REPOSITORY, useClass: MikroOrmXxxRepository }`.
- Los tests unitarios de Use Cases se escriben con stubs de `IXxxRepository` sin dependencias de framework.

## Alternativas consideradas

| Arquitectura | Descartada por |
|---|---|
| Capas clásicas (`controller → service → repository`) | Fat services inevitables a medida que crece la lógica; bajo aislamiento para tests |
| CQRS puro con Event Sourcing | Complejidad muy alta para el MVP; el modelo de datos relacional es suficiente |
| Screaming Architecture (feature folders planos) | No impone separación de concerns dentro del feature |
| **Hexagonal / Clean Architecture** | ✅ Seleccionado |
