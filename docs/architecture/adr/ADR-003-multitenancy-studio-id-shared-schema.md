# ADR-003: Multi-tenancy por `studio_id` (shared schema)

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

Negroni es una plataforma multi-tenant donde cada **Studio** es un tenant aislado. Necesitamos definir la estrategia de aislamiento de datos entre estudios. Existen tres modelos principales de multi-tenancy en bases de datos relacionales.

## Decisión

Implementar **shared database, shared schema** discriminando por `studio_id` en todas las tablas de negocio. No se usan schemas de PostgreSQL separados ni bases de datos por tenant.

## Motivos

- **Simplicidad operacional en MVP**: un solo schema es más fácil de administrar, hacer backup, y restaurar.
- **Costo**: una sola instancia de PostgreSQL en lugar de N instancias o schemas.
- **Migraciones simples**: una sola ejecución de `migration:run` actualiza todos los tenants.
- **Escalabilidad vertical suficiente** para la base de usuarios proyectada en el MVP (50-200 estudios).

## Implementación

1. Todas las entidades de negocio tienen `studio_id` como FK con índice.
2. Todo query de servicio recibe el `studio_id` del JWT y lo aplica como filtro.
3. El `StudioContextGuard` valida que el usuario tenga `StudioMembership.status === 'active'` para el studio del request.

```
studio_id (del JWT) → guard de tenant → use case → repository → WHERE studio_id = ?
```

## Consecuencias

- Si un bug omite el filtro `studio_id`, datos de un tenant podrían filtrarse a otro. **Mitigación**: se implementará una revisión de código obligatoria que verifique el filtro en cada repository, y tests de integración que validen aislamiento cross-tenant.
- No hay aislamiento a nivel de base de datos: un administrador con acceso directo a la BD puede ver todos los datos.

## Evolución futura

Si Negroni escala significativamente (miles de tenants, requerimientos de compliance), se puede migrar a **Row-Level Security (RLS) en PostgreSQL**, que delega el aislamiento al motor de base de datos. MikroORM es compatible con este enfoque. Candidato para Fase 3+.

## Alternativas consideradas

| Estrategia | Descartada por |
|---|---|
| Shared DB, schema por tenant | Complejidad operacional alta (N schemas, migraciones por tenant) |
| DB por tenant | Costo prohibitivo en MVP; complejidad de conexión dinámica |
| Shared DB, shared schema (RLS) | Más robusto pero mayor complejidad de setup; reservado para escala |
| **Shared DB, shared schema (`studio_id`)** | ✅ Seleccionado |
