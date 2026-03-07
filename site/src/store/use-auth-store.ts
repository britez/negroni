import { create } from 'zustand'
import { isJwtExpired } from '@/utils/decode-jwt'
import type { AuthUser } from '@/types/auth'

// Storage keys — namespaced to avoid collisions
const LS_ACCESS_TOKEN = 'negroni:accessToken'
const LS_REFRESH_TOKEN = 'negroni:refreshToken'
const LS_USER = 'negroni:user'

/**
 * Returns the stored accessToken only if it exists and has not expired.
 * Discards tokens without an `exp` claim (e.g. dev-only unsigned tokens).
 */
function loadAccessToken(): string | null {
  const token = localStorage.getItem(LS_ACCESS_TOKEN)
  if (!token || isJwtExpired(token)) return null
  return token
}

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LS_USER)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
  setAuth: (accessToken: string, refreshToken: string, user: AuthUser) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  // Seeded from localStorage on init — null if missing or expired
  accessToken: loadAccessToken(),
  refreshToken: localStorage.getItem(LS_REFRESH_TOKEN),
  user: loadUser(),
  setAuth: (accessToken, refreshToken, user) => {
    localStorage.setItem(LS_ACCESS_TOKEN, accessToken)
    localStorage.setItem(LS_REFRESH_TOKEN, refreshToken)
    localStorage.setItem(LS_USER, JSON.stringify(user))
    set({ accessToken, refreshToken, user })
  },
  clearAuth: () => {
    localStorage.removeItem(LS_ACCESS_TOKEN)
    localStorage.removeItem(LS_REFRESH_TOKEN)
    localStorage.removeItem(LS_USER)
    set({ accessToken: null, refreshToken: null, user: null })
  },
}))
