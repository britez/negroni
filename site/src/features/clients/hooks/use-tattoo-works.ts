import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import type { TattooWork } from '@/types/client'

export function useTattooWorks({
  studioId,
  clientId,
}: {
  studioId: string
  clientId: string
}) {
  return useQuery({
    queryKey: ['tattoo-works', clientId],
    queryFn: async () => {
      const r = await api.get<{ data: TattooWork[] }>(
        `/studios/${studioId}/clients/${clientId}/works`,
      )
      return r.data.data
    },
    enabled: Boolean(studioId) && Boolean(clientId),
  })
}
