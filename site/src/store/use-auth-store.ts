import { create } from 'zustand'
import type { AuthUser } from '@/types/auth'

// Storage keys — namespaced to avoid collisions
const LS_REFRESH_TOKEN = 'negroni:refreshToken'
const LS_USER = 'negroni:user'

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
  // accessToken is intentionally NOT persisted (short-lived, XSS risk)
  accessToken: null,
  // refreshToken and user survive page refresh via localStorage
  refreshToken: localStorage.getItem(LS_REFRESH_TOKEN),
  user: loadUser(),
  setAuth: (accessToken, refreshToken, user) => {
    localStorage.setItem(LS_REFRESH_TOKEN, refreshToken)
    localStorage.setItem(LS_USER, JSON.stringify(user))
    set({ accessToken, refreshToken, user })
  },
  clearAuth: () => {
    localStorage.removeItem(LS_REFRESH_TOKEN)
    localStorage.removeItem(LS_USER)
    set({ accessToken: null, refreshToken: null, user: null })
  },
}))
