# US-113 — Inventario de Insumos

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend
> **Estimación:** 6 puntos (BE: 3 · FE: 3)
> **Prioridad:** 🟡 Media
> **Depende de:** US-101 (auth), US-103 (AppLayout + ruta /inventario)
> **Habilita:** nada en v1 — módulo standalone

---

## Historia

**Como** founder del estudio,
**quiero** registrar y actualizar el stock de tintas, agujas y materiales del estudio,
**para** tener control de los insumos disponibles y recibir alertas cuando el stock está por agotarse.

---

## Contexto de Producto

> El inventario en Negroni v1 es simple: un listado de ítems con cantidad y umbral de alerta. No hay órdenes de compra, proveedores ni movimientos de stock automáticos (eso es Fase 3). El objetivo es darle al founder visibilidad de lo que tiene y una señal temprana de cuándo reponer.
>
> La infraestructura de dominio (`InventoryItem` entity, use cases, controller) ya existe. Esta US cubre la alerta de low stock y la UI completa.

---

## Criterios de Aceptación

1. El founder puede registrar un ítem de inventario con: nombre, categoría, cantidad, unidad y umbral de alerta.
2. El founder puede actualizar la cantidad o el umbral de cualquier ítem.
3. El listado muestra todos los ítems del estudio con su cantidad actual.
4. Los ítems con stock por debajo del umbral configurado se marcan visualmente como "Stock bajo".
5. Si `lowStockThreshold` no está configurado, no se muestra la alerta de stock bajo para ese ítem.
6. Los ítems se pueden filtrar por categoría.
7. Si no hay ítems, se muestra un estado vacío con CTA "Agregar primer insumo".

---

## Tareas — Backend

### Contexto: infraestructura existente

`InventoryItem` entity, `CreateInventoryItemUseCase`, `FindInventoryByStudioUseCase`, `UpdateInventoryItemUseCase` y `InventoryController` ya existen. Esta US valida que el comportamiento de `lowStockThreshold` está correctamente implementado y agrega tests.

### Validar comportamiento de `FindInventoryByStudioUseCase`

- [ ] Verificar que el use case retorna todos los ítems del studio ordenados por `name ASC`
- [ ] Verificar que el campo `lowStockThreshold` está disponible en la respuesta para que el frontend calcule el estado de alerta

> Nota: la alerta de low stock en v1 es **visual en el frontend** — el backend no genera notificaciones ni jobs por stock bajo (eso es el SHOULD de R-INV-02, que en v1 se implementa como badge visual).

### Agregar endpoint DELETE (faltante)

- [ ] Agregar `DELETE /studios/:studioId/inventory/:id` al `InventoryController`:
  ```ts
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.deleteInventoryItemUseCase.execute(id);
  }
  ```
- [ ] Crear `DeleteInventoryItemUseCase`:
  - Input: `{ id: string; studioId: string }`
  - Verificar que el ítem pertenece al studio → 404 si no existe, 403 si es de otro studio
  - Eliminar

### Testing

- [ ] `CreateInventoryItemUseCase`:
  - ✅ Ítem con todos los campos → creado correctamente
  - ✅ Ítem mínimo (nombre + cantidad) → creado sin categoría ni umbral
  - ✅ Cantidad negativa → `BadRequestException`
- [ ] `UpdateInventoryItemUseCase`:
  - ✅ Actualizar cantidad → persiste correctamente
  - ✅ Actualizar umbral → persiste correctamente
  - ✅ Ítem no encontrado → `NotFoundException`
- [ ] `FindInventoryByStudioUseCase`:
  - ✅ Retorna todos los ítems del studio con `lowStockThreshold`
  - ✅ Studio sin ítems → lista vacía
- [ ] `DeleteInventoryItemUseCase`:
  - ✅ Ítem propio del studio → eliminado
  - ✅ Ítem de otro studio → `ForbiddenException`

---

## Contrato de API

```
POST /api/v1/studios/:studioId/inventory
Authorization: Bearer <accessToken>

Body:
{
  "name": "Tinta negra 1oz — World Famous",
  "category": "ink",
  "quantity": 12,
  "unit": "frascos",
  "lowStockThreshold": 3
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "name": "Tinta negra 1oz — World Famous",
    "category": "ink",
    "quantity": 12,
    "unit": "frascos",
    "lowStockThreshold": 3,
    "createdAt": "2026-04-01T10:00:00.000Z"
  }
}
```

```
GET /api/v1/studios/:studioId/inventory
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": [
    {
      "id": "uuid",
      "name": "Tinta negra 1oz — World Famous",
      "category": "ink",
      "quantity": 2,
      "unit": "frascos",
      "lowStockThreshold": 3,
      "createdAt": "2026-04-01T10:00:00.000Z"
    }
  ]
}
```

```
PATCH /api/v1/studios/:studioId/inventory/:id
Authorization: Bearer <accessToken>

Body: { "quantity": 10 }   // solo los campos a actualizar

→ 200 OK  { "data": { ...item actualizado } }
```

```
DELETE /api/v1/studios/:studioId/inventory/:id
Authorization: Bearer <accessToken>

→ 204 No Content
→ 404 Not Found
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/inventory/
├── components/
│   ├── inventory-table.tsx           ← tabla de ítems con acciones
│   ├── inventory-item-row.tsx        ← fila de tabla con badge de stock
│   ├── inventory-form.tsx            ← formulario crear/editar ítem (modal)
│   ├── low-stock-badge.tsx           ← badge "Stock bajo" cuando quantity < threshold
│   └── inventory-empty-state.tsx     ← estado vacío con CTA
├── hooks/
│   ├── use-inventory.ts              ← useQuery: GET /inventory
│   ├── use-create-inventory-item.ts  ← useMutation: POST
│   ├── use-update-inventory-item.ts  ← useMutation: PATCH
│   └── use-delete-inventory-item.ts  ← useMutation: DELETE
└── schemas.ts                        ← Zod: createInventoryItemSchema
```

### Tipos

- [ ] Crear `site/src/types/inventory.ts`:
  ```ts
  export interface InventoryItem {
    id: string;
    studioId: string;
    name: string;
    category: string | undefined;
    quantity: number;
    unit: string | undefined;
    lowStockThreshold: number | undefined;
    createdAt: string;
  }
  ```

### Schema de validación

- [ ] `features/inventory/schemas.ts`:
  ```ts
  export const createInventoryItemSchema = z.object({
    name: z.string().min(2, 'Ingresá el nombre del insumo'),
    category: z.string().optional(),
    quantity: z.number().int().min(0, 'La cantidad no puede ser negativa'),
    unit: z.string().optional(),
    lowStockThreshold: z.number().int().min(0).optional(),
  });
  ```

### Hooks

- [ ] `use-inventory.ts`:
  - `useQuery({ queryKey: ['inventory', studioId], ... })`
  - Acepta `category?: string` como filtro client-side

- [ ] `use-create-inventory-item.ts`:
  - `onSuccess`: invalidar `['inventory', studioId]` + cerrar modal + toast

- [ ] `use-update-inventory-item.ts`:
  - `useMutation` → PATCH
  - `onSuccess`: invalidar `['inventory', studioId]` + toast

- [ ] `use-delete-inventory-item.ts`:
  - `useMutation` → DELETE
  - Confirmación antes de ejecutar (dialog)

### Componentes

- [ ] `low-stock-badge.tsx`:
  - Props: `{ quantity: number; threshold: number | undefined }`
  - Mostrar badge "Stock bajo" en rojo/naranja solo cuando `threshold` está definido y `quantity < threshold`

- [ ] `inventory-item-row.tsx`:
  - Nombre, categoría, cantidad + unidad, `LowStockBadge`, botones editar/eliminar
  - Inline edit de cantidad (click en el número → input directo, sin abrir modal)

- [ ] `inventory-table.tsx`:
  - Tabla con columnas: Nombre, Categoría, Stock, Acciones
  - Filtro por categoría (tabs o select)
  - Ordenar por nombre o por stock (asc/desc)

- [ ] `inventory-form.tsx`:
  - React Hook Form + validación
  - Sirve para crear Y editar (recibe `defaultValues`)

### Página y ruta

- [ ] `site/src/pages/inventory-page.tsx`:
  - Header: título "Inventario" + botón "Agregar insumo"
  - `InventoryTable` o `InventoryEmptyState`
  - Banner de alerta si hay ítems con stock bajo: "Tenés X insumos con stock bajo"

- [ ] Agregar ruta en `App.tsx`: `{ path: '/inventario', element: <InventoryPage /> }`
- [ ] Actualizar `utils/nav-items.ts` — habilitar Inventario: `available: true`

---

## Notas técnicas

- La lógica de alerta de stock bajo es **100% frontend** en v1 — el backend no tiene jobs ni notificaciones por este evento. Es simplemente `quantity < lowStockThreshold`.
- Las categorías en v1 son strings libres — no hay un enum de categorías. El frontend puede sugerir categorías comunes (ink, needles, gloves, etc.) como placeholder o autocomplete, pero no las valida.
- La eliminación de ítems no tiene soft delete — es un DELETE real. En Fase 2 se puede agregar historial de movimientos.

---

## Definición de Terminado (DoD)

- [ ] `POST /inventory` crea ítems con todos los campos opcionales
- [ ] `GET /inventory` retorna todos los ítems del studio incluyendo `lowStockThreshold`
- [ ] `PATCH /inventory/:id` actualiza cualquier campo del ítem
- [ ] `DELETE /inventory/:id` elimina el ítem con validación de pertenencia al studio
- [ ] Tests unitarios de todos los use cases pasan en CI
- [ ] La ruta `/inventario` es accesible desde el sidebar
- [ ] `InventoryTable` muestra los ítems con el badge de stock bajo cuando corresponde
- [ ] El banner de alerta de stock bajo es visible cuando hay ítems críticos
- [ ] `InventoryForm` sirve para crear y editar
- [ ] Al actualizar cantidad, la tabla se actualiza sin recargar la página
