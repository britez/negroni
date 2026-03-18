# US-115 — Dashboard: Clientes reales en sección "Clientes recientes"

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Frontend
> **Estimación:** 3 puntos (FE: 3)
> **Prioridad:** 🟡 Alta
> **Depende de:** US-104 (mock data a reemplazar), US-107 (CRM de clientes implementado — `useClients` disponible)
> **Habilita:** Dashboard con datos reales de clientes para el Founder

---

## Historia

**Como** founder del estudio,
**quiero** ver los últimos clientes registrados en el dashboard con datos reales,
**para** saber de un vistazo quiénes se sumaron recientemente sin tener que ir a la sección de Clientes.

---

## Contexto de Producto

El dashboard (US-104) se construyó con mock data como paso previo a tener el CRM implementado. La sección "Clientes recientes" muestra actualmente tres clientes estáticos hardcodeados en `features/dashboard/data/mock-data.ts`.

Con US-107 completada, `useClients` está disponible y la API `GET /studios/:studioId/clients` retorna los clientes reales del estudio. Esta US reemplaza el mock por datos reales usando el hook existente.

No se requieren cambios en backend.

---

## Criterios de Aceptación

1. La sección "Clientes recientes" del dashboard muestra hasta 3 clientes reales del estudio, ordenados por `createdAt` descendente (más recientes primero).
2. Si no hay clientes registrados, se muestra un empty state con CTA "Registrar el primer cliente" que navega a `/clientes`.
3. El link "Ver todos los clientes →" al pie de la sección navega a `/clientes`.
4. La sección muestra: avatar con iniciales (`UserAvatar`), nombre completo del cliente y fecha de alta formateada como relativa (ej: "hace 2 días").
5. Mientras se cargan los clientes, se muestra un skeleton en lugar de contenido vacío.
6. El mock data de clientes en `mock-data.ts` queda eliminado o comentado con referencia a este reemplazo.

---

## Tareas — Frontend

### Actualizar `recent-clients.tsx`

- [ ] Reemplazar el import de `MOCK_RECENT_CLIENTS` por `useClients` de `features/clients/hooks/use-clients.ts`
- [ ] Obtener `studioId` desde `useAuthStore`
- [ ] Tomar los primeros 3 resultados del array ordenado por `createdAt DESC`:
  ```ts
  const recentClients = clients
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);
  ```
- [ ] Mostrar skeleton de 3 filas mientras `isLoading === true`
- [ ] Reemplazar empty state hardcodeado por el nuevo condicional basado en `clients.length === 0`

### Skeleton

- [ ] Reutilizar o crear un skeleton de lista de 3 items con estructura similar a la card de cliente:
  - Avatar circular (32px) + dos líneas de texto (nombre + fecha)
  - Clases sugeridas: `animate-pulse bg-zinc-800 rounded`

### Empty state

- [ ] Cuando `recentClients.length === 0`:
  ```tsx
  <p className="text-zinc-500 text-sm">Todavía no registraste ningún cliente.</p>
  <Link to="/clientes" className="text-sm text-orange-400 hover:underline mt-1 inline-block">
    Registrar el primer cliente
  </Link>
  ```

### Limpiar mock data

- [ ] En `features/dashboard/data/mock-data.ts`, eliminar o comentar `MOCK_RECENT_CLIENTS`:
  ```ts
  // MOCK_RECENT_CLIENTS eliminado en US-115 — reemplazado por useClients
  ```
- [ ] Verificar que ningún otro componente del dashboard importe `MOCK_RECENT_CLIENTS`

---

## Notas técnicas

- Usar `useClients` existente sin modificarlo — el hook ya acepta `studioId` y retorna el array completo. El ordenamiento y el slice se hacen en el componente consumidor, no en el hook.
- La fecha relativa se puede formatear con `formatDistanceToNow` de `date-fns` (ya es dependencia del proyecto): `formatDistanceToNow(new Date(client.createdAt), { addSuffix: true, locale: es })`.
- No agregar paginación ni filtros — la sección es solo un preview. El listado completo vive en `/clientes`.
- No mostrar `linkedUserId` badge en esta sección — mantener la card simplificada (nombre + fecha). El badge de cuenta vinculada vive en `ClientCard` de la sección CRM.
- `UserAvatar` ya existe en `components/shared/` — reutilizar para el avatar con iniciales.

---

## Definición de Terminado (DoD)

- [ ] La sección "Clientes recientes" del dashboard consume `useClients` en lugar de mock data
- [ ] Se muestran hasta 3 clientes ordenados por `createdAt DESC`
- [ ] Skeleton visible durante la carga
- [ ] Empty state con CTA "Registrar el primer cliente" navega a `/clientes`
- [ ] Link "Ver todos los clientes →" navega a `/clientes`
- [ ] `MOCK_RECENT_CLIENTS` eliminado o comentado en `mock-data.ts`
- [ ] Sin errores de TypeScript ni ESLint
- [ ] Validado en el navegador con clientes reales en la DB local
- [ ] PR aprobado
