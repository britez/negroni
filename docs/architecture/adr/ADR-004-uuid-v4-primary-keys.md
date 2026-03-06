# ADR-004: UUID v4 como PK universal

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

Al definir el modelo de datos necesitamos elegir el tipo de clave primaria para todas las entidades. Las opciones principales son: enteros auto-incrementales (`SERIAL` / `BIGSERIAL`), UUIDs generados en el servidor, o UUIDs generados en el cliente.

## Decisión

Usar **UUID v4** generado en el servidor como clave primaria para todas las entidades, sin excepción.

```typescript
@PrimaryKey({ type: 'uuid' })
id = v4();
```

## Motivos

1. **Seguridad**: evita la enumeración de recursos. Un atacante no puede adivinar IDs válidos de otros tenants haciendo `GET /appointments/1`, `GET /appointments/2`...
2. **Distribuibilidad**: los IDs pueden generarse en múltiples instancias o en el cliente sin coordinación central.
3. **Imports/exports**: facilita la migración y sincronización de datos entre entornos sin colisiones de IDs.
4. **Consistencia**: un mismo modelo de IDs en todas las entidades simplifica el código genérico (ej: base repository).

## Consecuencias

- Los UUIDs ocupan más espacio que los enteros (16 bytes vs 4-8 bytes) y generan índices B-tree ligeramente menos eficientes.
- En PostgreSQL, se usa el tipo nativo `uuid` que está optimizado para esto.
- Para generación: se usa la función `v4()` de la librería `uuid` (ya incluida como dependencia transitiva de NestJS/MikroORM).

## Alternativas consideradas

| Tipo de PK | Descartado por |
|---|---|
| `SERIAL` (auto-increment) | Permite enumeración; no distribuible |
| `BIGSERIAL` | Igual que SERIAL con mayor rango |
| ULID | Válido (ordenable lexicográficamente), puede adoptarse en el futuro |
| UUID v7 (ordenable) | Spec más nueva; considerar si el rendimiento de índices se vuelve un problema |
| **UUID v4** | ✅ Seleccionado |
