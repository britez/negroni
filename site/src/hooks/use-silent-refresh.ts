import { useState, useEffect } from 'react'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/use-auth-store'
import { decodeJwtPayload } from '@/utils/decode-jwt'
import type { AuthResponse, AuthUser } from '@/types/auth'

/**
 * Silently rehydrates auth state on app mount using the stored refreshToken.
 *
 * - If no refreshToken is present → immediately sets isChecking = false.
 * - Calls POST /auth/refresh with { refreshToken } in body.
 * - On success: updates Zustand store with new tokens + user.
 * - On failure: clears auth state (token expired / revoked).
 * - Always resolves to isChecking = false so the app can render.
 */
export function useSilentRefresh() {
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const refreshToken = useAuthStore.getState().refreshToken

    if (!refreshToken) {
      setIsChecking(false)
      return
    }

    api
      .post<{ data: AuthResponse }>('/auth/refresh', { refreshToken })
      .then(({ data }) => {
        const { accessToken, refreshToken: newRefreshToken, user } = data.data
        const payload = decodeJwtPayload<{ sub?: string; studioId?: string; role?: string }>(
          accessToken,
        )
        const authUser: AuthUser = {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          studioId: payload?.studioId ?? null,
          role: payload?.role ?? 'founder',
        }
        useAuthStore.getState().setAuth(accessToken, newRefreshToken, authUser)
      })
      .catch(() => {
        useAuthStore.getState().clearAuth()
      })
      .finally(() => {
        setIsChecking(false)
      })
  }, [])

  return { isChecking }
}
