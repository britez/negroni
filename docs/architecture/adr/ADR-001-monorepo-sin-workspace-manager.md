# ADR-001: Monorepo sin workspace manager

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

El proyecto tiene dos proyectos distintos (`site/` y `api/`) que conviven en el mismo repositorio. Existen herramientas de gestión de monorepos como Nx, Turborepo o pnpm workspaces que podrían orquestar builds, tests y dependencias compartidas entre los dos proyectos.

## Decisión

Monorepo simple con directorios `site/` y `api/` **sin** Nx, Turborepo ni pnpm workspaces de momento. Cada proyecto gestiona sus propias dependencias de forma independiente.

## Motivos

- Evitar complejidad prematura en etapa pre-MVP. El overhead de configuración de Turborepo o Nx no está justificado con dos proyectos que no comparten código en este momento.
- Menos fricción para desarrolladores que se incorporan al proyecto.
- El tiempo de setup del CI/CD es significativamente menor.

## Consecuencias

- No hay código TypeScript compartido entre `site/` y `api/` (ej. tipos de respuesta de API). Cada proyecto define sus propios tipos.
- Si en el futuro se añade un paquete compartido (ej. `packages/shared-types`), se migrará a **pnpm workspaces + Turborepo** en Fase 2.

## Alternativas consideradas

| Opción | Descartada por |
|---|---|
| pnpm workspaces | Complejidad prematura sin paquetes compartidos aún |
| Nx | Curva de aprendizaje alta; overkill para 2 proyectos |
| Turborepo | Válido en el futuro; reservado para cuando haya shared packages |
