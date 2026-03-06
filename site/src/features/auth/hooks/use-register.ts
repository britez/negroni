import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/use-auth-store'
import { decodeJwtPayload } from '@/utils/decode-jwt'
import type { AuthResponse, AuthUser } from '@/types/auth'

export interface RegisterDto {
  email: string
  password: string
  fullName: string
  studioName: string
  studioSlug: string
}

export interface RegisterApiError {
  type: 'email_conflict' | 'slug_conflict' | 'rate_limit' | 'validation' | 'server'
  message: string
}

function parseRegisterError(error: unknown): RegisterApiError {
  if (!isAxiosError(error)) {
    return { type: 'server', message: 'Algo no salió bien de nuestro lado. Intentá de nuevo o escribinos a hola@negroni.app' }
  }

  const status = error.response?.status
  const message: string =
    typeof error.response?.data?.message === 'string'
      ? error.response.data.message
      : ''

  if (status === 409) {
    if (/email/i.test(message)) {
      return { type: 'email_conflict', message: 'Ya existe una cuenta con ese email. ¿Querés iniciar sesión?' }
    }
    if (/slug/i.test(message)) {
      return {
        type: 'slug_conflict',
        message: 'Ese nombre de estudio ya está en uso. Probá con una variación, por ejemplo agregando tu ciudad.',
      }
    }
  }

  if (status === 429) {
    return { type: 'rate_limit', message: 'Demasiados intentos. Esperá unos minutos e intentá de nuevo.' }
  }

  return { type: 'server', message: 'Algo no salió bien de nuestro lado. Intentá de nuevo o escribinos a hola@negroni.app' }
}

export function useRegister() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (dto: RegisterDto) =>
      api
        .post<{ data: AuthResponse }>('/auth/register', dto)
        .then((r) => r.data.data),
    onSuccess: (data) => {
      const payload = decodeJwtPayload<{ sub?: string; studioId?: string; role?: string }>(
        data.accessToken,
      )
      const user: AuthUser = {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.fullName,
        studioId: payload?.studioId ?? null,
        role: payload?.role ?? 'founder',
      }
      useAuthStore.getState().setAuth(data.accessToken, data.refreshToken, user)
      navigate('/dashboard')
    },
  })
}

export { parseRegisterError }
