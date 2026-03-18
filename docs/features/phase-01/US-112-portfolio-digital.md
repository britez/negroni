# US-112 — Portfolio Digital

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend · UX Writing
> **Estimación:** 7 puntos (BE: 3 · FE: 3 · UX: 1)
> **Prioridad:** 🟡 Media
> **Depende de:** US-101 (auth), US-103 (AppLayout + ruta /portfolio), US-105 (artistas con membresía para asociar el portfolio al artista)
> **Habilita:** Fase 2 — URL pública compartible del portfolio del estudio (R-PORT-02)

---

## Historia

**Como** founder o artista del estudio,
**quiero** subir imágenes de trabajos terminados y organizarlas por estilo y etiquetas,
**para** tener un portfolio digital del estudio accesible desde el panel.

---

## Contexto de Producto

> El portfolio digital es la vitrina del trabajo del estudio. En v1 es un gestor interno — subir, organizar y ver los trabajos. La URL pública compartible con clientes (R-PORT-02) está planificada para Fase 2.
>
> Las imágenes se suben a AWS S3 o Cloudflare R2 según configuración de la infra. El campo `imageUrl` en `PortfolioItem` almacena la URL pública del objeto en el bucket.
>
> La infraestructura de dominio (`PortfolioItem` entity, use cases, controller) ya existe. Esta US cubre la integración con upload de imágenes y la UI completa.

---

## Criterios de Aceptación

1. Founder y artistas pueden subir imágenes de trabajos terminados al portfolio del estudio.
2. Cada ítem de portfolio puede tener: imagen (obligatoria), estilo de tatuaje (opcional), etiquetas (opcional), visibilidad (`isPublic` — para Fase 2).
3. El portfolio se lista como grilla de imágenes con estilo y tags visibles en hover.
4. Founder y artistas pueden eliminar ítems del portfolio.
5. El artista puede subir imágenes a su portfolio personal (vinculadas a su `artistId`).
6. El founder ve todos los ítems del portfolio del estudio; el artista ve los suyos y los del estudio (isPublic).
7. Si no hay ítems, se muestra un estado vacío con CTA "Subir primer trabajo".

---

## Tareas — Backend

### Contexto: infraestructura existente

`PortfolioItem` entity, `CreatePortfolioItemUseCase`, `FindPortfolioByStudioUseCase`, `DeletePortfolioItemUseCase` y `PortfolioController` ya existen. Esta US agrega:
- Integración real con el servicio de uploads (S3/R2) — el endpoint actual recibe `imageUrl` directamente, en v1 puede quedar así si el frontend sube directamente al bucket con presigned URL
- Validación de permisos al eliminar (solo el artista dueño o el founder puede eliminar)
- Tests de integración

### Actualizar `DeletePortfolioItemUseCase`

- [ ] Agregar validación de permisos:
  - Input: `{ id: string; requesterId: string; studioId: string }`
  - Recuperar el ítem — si no existe → `PortfolioItemNotFoundException`
  - Si el requester es artista → solo puede eliminar ítems propios (`artistId === requesterId`)
  - Si el requester es founder → puede eliminar cualquier ítem del studio
  - Verificar que el ítem pertenece al `studioId` (cross-tenant)

### Endpoint de presigned URL para upload (opcional v1)

Si el frontend necesita subir directamente al bucket sin pasar por el API:
- [ ] Crear `GET /studios/:studioId/portfolio/upload-url?filename=xxx.jpg`:
  - Genera una presigned URL de S3/R2 con TTL de 5 minutos
  - El frontend sube la imagen directo al bucket y luego llama `POST /portfolio` con la `imageUrl` resultante

> Decisión de implementación: si el `UploadsService` ya está configurado en el proyecto, reutilizarlo. Si no, en v1 el frontend puede recibir la URL del objeto directamente (upload simplificado).

### Testing

- [ ] `CreatePortfolioItemUseCase`:
  - ✅ Ítem con todos los campos → creado correctamente
  - ✅ Ítem mínimo (solo `imageUrl` y `artistId`) → creado correctamente
- [ ] `DeletePortfolioItemUseCase`:
  - ✅ Artista elimina su propio ítem → eliminado
  - ✅ Artista intenta eliminar ítem de otro artista → `ForbiddenException`
  - ✅ Founder elimina cualquier ítem del estudio → eliminado
  - ✅ Ítem no encontrado → `PortfolioItemNotFoundException`

---

## Contrato de API

```
POST /api/v1/studios/:studioId/portfolio
Authorization: Bearer <accessToken>

Body:
{
  "artistId": "uuid-del-artista",
  "imageUrl": "https://cdn.r2.example.com/studios/uuid/portfolio/img.jpg",
  "style": "japones",               // opcional
  "tags": ["sleeve", "color"],      // opcional
  "isPublic": false                 // opcional, default: false
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "studioId": "uuid",
    "artistId": "uuid",
    "imageUrl": "https://cdn.r2.example.com/...",
    "style": "japones",
    "tags": ["sleeve", "color"],
    "isPublic": false,
    "createdAt": "2026-04-01T10:00:00.000Z"
  }
}
```

```
GET /api/v1/studios/:studioId/portfolio
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": [
    {
      "id": "uuid",
      "artistId": "uuid",
      "imageUrl": "https://cdn.r2.example.com/...",
      "style": "japones",
      "tags": ["sleeve"],
      "isPublic": false,
      "createdAt": "2026-04-01T10:00:00.000Z"
    }
  ]
}
```

```
DELETE /api/v1/studios/:studioId/portfolio/:id
Authorization: Bearer <accessToken>

→ 204 No Content
→ 403 Forbidden  (artista intenta eliminar ítem ajeno)
→ 404 Not Found  (ítem no existe)
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/portfolio/
├── components/
│   ├── portfolio-grid.tsx            ← grilla de imágenes responsive
│   ├── portfolio-item-card.tsx       ← card con imagen + hover overlay
│   ├── portfolio-empty-state.tsx     ← estado vacío con CTA
│   └── upload-portfolio-modal.tsx    ← modal con formulario de upload
├── hooks/
│   ├── use-portfolio.ts              ← useQuery: GET /portfolio
│   ├── use-create-portfolio-item.ts  ← useMutation: POST
│   └── use-delete-portfolio-item.ts  ← useMutation: DELETE
└── schemas.ts                        ← Zod: createPortfolioItemSchema
```

### Tipos

- [ ] Crear `site/src/types/portfolio.ts`:
  ```ts
  export interface PortfolioItem {
    id: string;
    studioId: string;
    artistId: string;
    imageUrl: string;
    style: string | undefined;
    tags: string[];
    isPublic: boolean;
    createdAt: string;
  }
  ```

### Schema de validación

- [ ] `features/portfolio/schemas.ts`:
  ```ts
  export const createPortfolioItemSchema = z.object({
    imageUrl: z.string().url('URL de imagen inválida'),
    style: z.string().optional(),
    tags: z.array(z.string()).optional(),
    isPublic: z.boolean().optional().default(false),
  });
  ```

### Hooks

- [ ] `use-portfolio.ts`:
  - `useQuery({ queryKey: ['portfolio', studioId], ... })`

- [ ] `use-create-portfolio-item.ts`:
  - Maneja: (1) upload de imagen al bucket, (2) POST con `imageUrl` resultante
  - En v1 simplificado: el usuario ingresa una URL directamente (sin upload nativo)
  - `onSuccess`: invalidar `['portfolio', studioId]` + cerrar modal + toast

- [ ] `use-delete-portfolio-item.ts`:
  - `useMutation` → DELETE
  - Confirmación antes de ejecutar (dialog)
  - `onSuccess`: invalidar `['portfolio', studioId]` + toast

### Componentes

- [ ] `portfolio-item-card.tsx`:
  - Imagen a tamaño completo con aspect ratio 1:1 (square crop)
  - Overlay en hover: estilo, tags, botón eliminar
  - Solo mostrar el botón eliminar si el usuario tiene permisos (artista dueño o founder)

- [ ] `portfolio-grid.tsx`:
  - Grid responsive: 2 columnas en mobile, 3 en tablet, 4 en desktop
  - Usa `portfolio-item-card.tsx` para cada ítem

- [ ] `upload-portfolio-modal.tsx`:
  - En v1: input de URL de imagen + campos de metadata
  - CTA "Agregar al portfolio"

### Página y ruta

- [ ] `site/src/pages/portfolio-page.tsx`:
  - Header: título "Portfolio" + botón "Agregar trabajo"
  - `PortfolioGrid` o `PortfolioEmptyState`

- [ ] Agregar ruta en `App.tsx`: `{ path: '/portfolio', element: <PortfolioPage /> }`
- [ ] Actualizar `utils/nav-items.ts` — habilitar Portfolio: `available: true`

---

## Tareas — UX Writing

### Modal de upload

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Título | "Subir imagen" | "Agregar trabajo al portfolio" |
| Label imageUrl | "URL" | "URL de la imagen" |
| Hint imageUrl | — | "Subí la imagen a tu servicio de almacenamiento y pegá la URL acá." |
| Label style | "Estilo" | "Estilo de tatuaje" |
| Label tags | "Etiquetas" | "Etiquetas (separadas por coma)" |
| CTA | "Guardar" | "Agregar al portfolio" |

### Estado vacío

| Elemento | ✅ Usar |
|---|---|
| Título | "El portfolio está vacío" |
| Descripción | "Agregá fotos de los trabajos del estudio para mostrar el nivel del equipo." |
| CTA | "Agregar el primer trabajo" |

### Toast de éxito

| ✅ Usar |
|---|
| "Trabajo agregado al portfolio." |

---

## Notas técnicas

- En v1 el upload se simplifica: el usuario ingresa una URL directa (puede ser de S3, R2, Instagram CDN, etc.). El upload nativo con drag & drop y presigned URLs se implementa en Fase 2 junto con la URL pública compartible.
- `isPublic: false` por defecto — cuando se implemente la URL pública en Fase 2, el founder podrá marcar ítems como públicos.
- El campo `style` en `PortfolioItem` es `string` libre — no está tipado como enum para dar más flexibilidad al artista en v1.

---

## Definición de Terminado (DoD)

- [ ] `POST /portfolio` crea un ítem con imagen y metadata
- [ ] `GET /portfolio` retorna todos los ítems del estudio
- [ ] `DELETE /portfolio/:id` elimina el ítem con validación de permisos
- [ ] Artista no puede eliminar ítems de otro artista (403 verificado)
- [ ] Tests unitarios pasan en CI
- [ ] La ruta `/portfolio` es accesible desde el sidebar
- [ ] `PortfolioGrid` muestra las imágenes con overlay de metadata
- [ ] `UploadPortfolioModal` se puede completar y enviar desde el navegador
- [ ] El estado vacío tiene CTA funcional
- [ ] Al agregar un ítem, la grilla se actualiza sin recargar la página
