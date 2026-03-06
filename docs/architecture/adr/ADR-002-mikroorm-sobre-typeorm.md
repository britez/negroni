# ADR-002: MikroORM sobre TypeORM

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

El stack original del README mencionaba TypeORM como ORM para el backend NestJS. Al iniciar el scaffold del `api/`, se evaluaron las alternativas modernas disponibles para un proyecto NestJS + PostgreSQL + TypeScript.

## Decisión

Adoptar **MikroORM v6** como ORM principal en lugar de TypeORM.

## Motivos

1. **TypeORM** tiene desarrollo muy lento: bugs críticos conocidos sin resolver desde 2022, PRs abandonados, y la comunidad está migrando activamente hacia alternativas.
2. **MikroORM** provee el patrón **Unit of Work**: agrupa todas las operaciones de escritura de una request en una sola transacción implícita. Crítico para mantener consistencia en operaciones multi-entidad (ej: crear appointment + payment).
3. **Identity Map**: evita queries duplicadas dentro del mismo contexto de request. Mejora el rendimiento sin caché adicional.
4. **`@mikro-orm/nestjs`**: módulo oficial bien mantenido con soporte para `RequestContext` automático, compatible con el sistema de DI de NestJS.
5. La API de decoradores es similar a TypeORM → migración conceptual sencilla para el equipo.
6. **Migrations robustas**: generación automática de diffs entre entidades y esquema de BD.

## Consecuencias

- Curva de aprendizaje levemente mayor que TypeORM para el patrón `em.fork()` y Request Context.
- Las entidades se definen como clases con decoradores `@Entity()`, `@Property()`, `@ManyToOne()` etc. de `@mikro-orm/core`.
- Se usa `@mikro-orm/postgresql` como driver para PostgreSQL.

## Alternativas consideradas

| ORM | Descartado por |
|---|---|
| TypeORM | Mantenimiento lento, bugs sin resolver |
| Prisma | Schema externo (no decoradores), sin Unit of Work, vendor lock-in en migraciones |
| Drizzle | Sin integración oficial NestJS, orientado a serverless/edge, sin Unit of Work |
| MikroORM | ✅ Seleccionado |
