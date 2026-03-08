import { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/use-auth-store'
import { decodeJwtPayload, isJwtExpired } from '@/utils/decode-jwt'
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

function buildAuthUser(data: AuthResponse): AuthUser {
  const payload = decodeJwtPayload<{ sub?: string; studioId?: string; role?: string }>(
    data.accessToken,
  )
  return {
    id: data.user.id,
    email: data.user.email,
    fullName: data.user.fullName,
    studioId: payload?.studioId ?? null,
    role: payload?.role ?? 'founder',
    createdAt: data.user.createdAt,
  }
}

export function useAuth() {
  const navigate = useNavigate()

  // ── Silent refresh (hydration on mount) ─────────────────────────────────
  // Reads refreshToken from Zustand (seeded from localStorage on init).
  // On success: rotates tokens in store. On failure: clears auth.
  // AuthGuard handles the actual redirect once isChecking = false.
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const { accessToken, refreshToken } = useAuthStore.getState()

    // Valid (non-expired) accessToken already in store — seeded from localStorage on init.
    // No network round-trip needed; the user is already authenticated.
    if (accessToken && !isJwtExpired(accessToken)) {
      setIsChecking(false)
      return
    }

    if (!refreshToken) {
      setIsChecking(false)
      return
    }

    api
      .post<{ data: { accessToken: string; refreshToken: string } }>('/auth/refresh', { refreshToken })
      .then(({ data }) => {
        // /auth/refresh does NOT return user — preserve the one already in store
        const currentUser = useAuthStore.getState().user
        if (currentUser) {
          useAuthStore.getState().setAuth(
            data.data.accessToken,
            data.data.refreshToken,
            currentUser,
          )
        }
      })
      .catch(() => {
        useAuthStore.getState().clearAuth()
      })
      .finally(() => {
        setIsChecking(false)
      })
  }, [])

  // ── Login ────────────────────────────────────────────────────────────────
  const {
    mutate: loginMutate,
    isPending: loginPending,
    error: loginError,
  } = useMutation<AuthResponse, LoginApiError, LoginFormValues>({
    mutationFn: async (dto) => {
      try {
        const r = await api.post<{ data: AuthResponse }>('/auth/login', dto)
        return r.data.data
      } catch (err) {
        throw parseLoginError(err)
      }
    },
    onSuccess: (data) => {
      useAuthStore.getState().setAuth(data.accessToken, data.refreshToken, buildAuthUser(data))
      navigate('/dashboard')
    },
  })

  // ── Logout ───────────────────────────────────────────────────────────────
  // Stateless — no backend endpoint. onSettled guarantees local logout even
  // if the mutation itself were to fail.
  const { mutate: logoutMutate, isPending: logoutPending } = useMutation({
    mutationFn: () => Promise.resolve(),
    onSettled: () => {
      useAuthStore.getState().clearAuth()
      navigate('/login')
    },
  })

  const user = useAuthStore((s) => s.user)

  return {
    // hydration
    isChecking,
    // user
    user,
    // login
    login: (dto: LoginFormValues) => loginMutate(dto),
    loginPending,
    loginError,
    // logout
    logout: () => logoutMutate(),
    logoutPending,
  }
}

export { parseLoginError }
