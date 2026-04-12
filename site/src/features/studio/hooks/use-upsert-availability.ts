// use-upsert-availability.ts — PUT mutation para disponibilidad del estudio

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '@/lib/axios'
import type { StudioAvailability, UpsertAvailabilityRequest } from '@/types/studio'

export interface UpsertAvailabilityApiError {
  type: 'server'
  message: string
}

function parseUpsertAvailabilityError(error: unknown): UpsertAvailabilityApiError {
  if (!isAxiosError(error)) {
    return { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }
  }

  // Errores del backend son genéricos para PUT availability
  return { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }
}

export function useUpsertAvailability(studioId: string | null | undefined) {
  const queryClient = useQueryClient()

  const { mutate, mutateAsync, isPending, error } = useMutation<
    StudioAvailability,
    UpsertAvailabilityApiError,
    UpsertAvailabilityRequest
  >({
    mutationFn: async (dto: UpsertAvailabilityRequest) => {
      const r = await api.put<StudioAvailability>(
        `/studios/${studioId}/availability`,
        dto
      )
      return r.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['studio-availability', studioId] })
    },
  })

  return { mutate, mutateAsync, isPending, error }
}
