import { useQueryClient } from '@tanstack/react-query'
import { useClients } from './use-clients'
import type { Client } from '@/types/client'

/**
 * Obtiene el detalle de un cliente desde la query cache de ['clients', studioId].
 *
 * No dispara una petición HTTP propia: lee los datos ya populados por useClients.
 * Si la cache está vacía (acceso directo por URL), ejecuta useClients en background
 * para poblar el cache y retornar el cliente una vez disponible.
 *
 * Nota: no existe endpoint GET /studios/:studioId/clients/:clientId en el backend.
 */
export function useClientDetail(clientId: string, studioId: string) {
  const queryClient = useQueryClient()

  // Intenta leer desde la cache sin re-fetch
  const cached = queryClient.getQueryData<Client[]>(['clients', studioId])
  const clientFromCache = cached?.find((c) => c.id === clientId)

  // Si la cache está vacía, dispara useClients en background para poblarla
  const { isLoading } = useClients(studioId)

  // Tras el fetch de background, relee la cache
  const fallbackList = queryClient.getQueryData<Client[]>(['clients', studioId])
  const client: Client | undefined =
    clientFromCache ?? fallbackList?.find((c) => c.id === clientId)

  return {
    client,
    isLoading: !clientFromCache && isLoading,
  }
}
