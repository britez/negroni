import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/use-auth-store'
import { decodeJwtPayload } from '@/utils/decode-jwt'
import type { AuthResponse, AuthUser } from '@/types/auth'
import type { LoginFormValues } from '../schemas'

export interface LoginApiError {
  type: 'invalid_credentials' | 'no_active_studio' | 'rate_limit' | 'server'
  message: string
}

function parseLoginError(error: unknown): LoginApiError {
  if (!isAxiosError(error)) {
    return {
      type: 'server',
      message: 'Algo no salió bien. Intentá de nuevo o escribinos a hola@negroni.app',
    }
  }

  const status = error.response?.status
  const code: unknown = error.response?.data?.code

  if (status === 401 && code === 'NO_ACTIVE_STUDIO') {
    return {
      type: 'no_active_studio',
      message:
        'No podemos acceder a tu cuenta en este momento. Escribinos a hola@negroni.app y te ayudamos.',
    }
  }

  if (status === 401) {
    return {
      type: 'invalid_credentials',
      message: 'El email o la contraseña no son correctos.',
    }
  }

  if (status === 429) {
    return {
      type: 'rate_limit',
      message: 'Demasiados intentos seguidos. Esperá unos minutos e intentá de nuevo.',
    }
  }

  return {
    type: 'server',
    message: 'Algo no salió bien. Intentá de nuevo o escribinos a hola@negroni.app',
  }
}

export function useLogin() {
  const navigate = useNavigate()

  const { mutate, isPending, error } = useMutation<AuthResponse, LoginApiError, LoginFormValues>({
    mutationFn: async (dto: LoginFormValues) => {
      try {
        const r = await api.post<{ data: AuthResponse }>('/auth/login', dto)
        return r.data.data
      } catch (err) {
        throw parseLoginError(err)
      }
    },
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

  return {
    login: (dto: LoginFormValues) => mutate(dto),
    isPending,
    error,
  }
}

export { parseLoginError }
