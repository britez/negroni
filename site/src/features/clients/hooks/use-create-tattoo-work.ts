import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '@/lib/axios'
import type { TattooWork, CreateTattooWorkDto } from '@/types/client'

export interface CreateTattooWorkApiError {
  type: 'server'
  message: string
}

function parseCreateTattooWorkError(error: unknown): CreateTattooWorkApiError {
  if (!isAxiosError(error)) {
    return { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }
  }

  return { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }
}

interface UseCreateTattooWorkOptions {
  studioId: string
  clientId: string
  onSuccess?: () => void
}

export function useCreateTattooWork({
  studioId,
  clientId,
  onSuccess,
}: UseCreateTattooWorkOptions) {
  const queryClient = useQueryClient()

  const { mutate, isPending, error } = useMutation<
    TattooWork,
    CreateTattooWorkApiError,
    CreateTattooWorkDto
  >({
    mutationFn: async (dto: CreateTattooWorkDto) => {
      try {
        const r = await api.post<{ data: TattooWork }>(
          `/studios/${studioId}/clients/${clientId}/works`,
          dto,
        )
        return r.data.data
      } catch (err) {
        throw parseCreateTattooWorkError(err)
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tattoo-works', clientId] })
      onSuccess?.()
    },
  })

  return { mutate, isPending, error }
}
