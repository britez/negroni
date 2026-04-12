// use-studio-availability.ts — GET query para disponibilidad del estudio

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import type { StudioAvailability } from '@/types/studio'

export function useStudioAvailability(studioId: string | null | undefined) {
  return useQuery({
    queryKey: ['studio-availability', studioId],
    queryFn: async () => {
      const r = await api.get<{ data: StudioAvailability }>(
        `/studios/${studioId}/availability`
      )
      return r.data.data
    },
    enabled: Boolean(studioId),
    staleTime: 0,
  })
}
