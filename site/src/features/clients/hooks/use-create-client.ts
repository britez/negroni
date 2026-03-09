import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '@/lib/axios'
import type { Client, CreateClientDto } from '@/types/client'

export interface CreateClientApiError {
  type: 'email_conflict' | 'server'
  message: string
}

function parseCreateClientError(error: unknown): CreateClientApiError {
  if (!isAxiosError(error)) {
    return { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }
  }

  const status = error.response?.status
  const code: unknown = error.response?.data?.error

  if (status === 409 && code === 'CLIENT_EMAIL_CONFLICT') {
    return {
      type: 'email_conflict',
      message: 'Ya hay un cliente con ese email en tu estudio.',
    }
  }

  return { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' }
}

interface UseCreateClientOptions {
  studioId: string
  onSuccess?: () => void
}

export function useCreateClient({ studioId, onSuccess }: UseCreateClientOptions) {
  const queryClient = useQueryClient()

  const { mutate, isPending, error } = useMutation<Client, CreateClientApiError, CreateClientDto>({
    mutationFn: async (dto: CreateClientDto) => {
      try {
        const r = await api.post<{ data: Client }>(`/studios/${studioId}/clients`, dto)
        return r.data.data
      } catch (err) {
        throw parseCreateClientError(err)
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients', studioId] })
      onSuccess?.()
    },
  })

  return { mutate, isPending, error }
}
