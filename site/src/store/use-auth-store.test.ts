import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from './use-auth-store'
import type { AuthUser } from '@/types/auth'

const mockUser: AuthUser = {
  id: 'user-uuid',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'studio-uuid',
  role: 'founder',
}

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth()
  })

  describe('initial state', () => {
    it('accessToken is null initially', () => {
      expect(useAuthStore.getState().accessToken).toBeNull()
    })

    it('refreshToken is null initially', () => {
      expect(useAuthStore.getState().refreshToken).toBeNull()
    })

    it('user is null initially', () => {
      expect(useAuthStore.getState().user).toBeNull()
    })
  })

  describe('setAuth', () => {
    it('stores accessToken in memory', () => {
      useAuthStore.getState().setAuth('access-token-123', 'refresh-token-456', mockUser)
      expect(useAuthStore.getState().accessToken).toBe('access-token-123')
    })

    it('stores refreshToken in memory', () => {
      useAuthStore.getState().setAuth('access-token-123', 'refresh-token-456', mockUser)
      expect(useAuthStore.getState().refreshToken).toBe('refresh-token-456')
    })

    it('stores user object', () => {
      useAuthStore.getState().setAuth('access-token-123', 'refresh-token-456', mockUser)
      expect(useAuthStore.getState().user).toEqual(mockUser)
    })

    it('stores all user fields correctly', () => {
      useAuthStore.getState().setAuth('tok', 'ref', mockUser)
      const { user } = useAuthStore.getState()
      expect(user?.id).toBe('user-uuid')
      expect(user?.email).toBe('founder@estudio.com')
      expect(user?.fullName).toBe('Ana Torres')
      expect(user?.studioId).toBe('studio-uuid')
      expect(user?.role).toBe('founder')
    })

    it('overwrites existing auth state', () => {
      useAuthStore.getState().setAuth('old-token', 'old-ref', mockUser)
      const newUser = { ...mockUser, email: 'new@test.com' }
      useAuthStore.getState().setAuth('new-token', 'new-ref', newUser)
      expect(useAuthStore.getState().accessToken).toBe('new-token')
      expect(useAuthStore.getState().user?.email).toBe('new@test.com')
    })
  })

  describe('clearAuth', () => {
    it('clears accessToken', () => {
      useAuthStore.getState().setAuth('tok', 'ref', mockUser)
      useAuthStore.getState().clearAuth()
      expect(useAuthStore.getState().accessToken).toBeNull()
    })

    it('clears refreshToken', () => {
      useAuthStore.getState().setAuth('tok', 'ref', mockUser)
      useAuthStore.getState().clearAuth()
      expect(useAuthStore.getState().refreshToken).toBeNull()
    })

    it('clears user', () => {
      useAuthStore.getState().setAuth('tok', 'ref', mockUser)
      useAuthStore.getState().clearAuth()
      expect(useAuthStore.getState().user).toBeNull()
    })

    it('is idempotent when already cleared', () => {
      useAuthStore.getState().clearAuth()
      useAuthStore.getState().clearAuth()
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })

  describe('token is never persisted', () => {
    it('does not write accessToken to localStorage', () => {
      useAuthStore.getState().setAuth('secret-token', 'ref', mockUser)
      expect(localStorage.getItem('accessToken')).toBeNull()
    })

    it('does not write any token to sessionStorage', () => {
      useAuthStore.getState().setAuth('secret-token', 'ref', mockUser)
      expect(sessionStorage.getItem('accessToken')).toBeNull()
      expect(sessionStorage.getItem('refreshToken')).toBeNull()
    })
  })
})
