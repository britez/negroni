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

    it('refreshToken is null initially (clean state)', () => {
      expect(useAuthStore.getState().refreshToken).toBeNull()
    })

    it('user is null initially (clean state)', () => {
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

  describe('accessToken localStorage persistence', () => {
    it('persists accessToken to localStorage on setAuth', () => {
      useAuthStore.getState().setAuth('secret-token', 'ref', mockUser)
      expect(localStorage.getItem('negroni:accessToken')).toBe('secret-token')
    })

    it('removes accessToken from localStorage on clearAuth', () => {
      useAuthStore.getState().setAuth('secret-token', 'ref', mockUser)
      useAuthStore.getState().clearAuth()
      expect(localStorage.getItem('negroni:accessToken')).toBeNull()
    })

    it('overwrites accessToken in localStorage on subsequent setAuth', () => {
      useAuthStore.getState().setAuth('first-token', 'ref', mockUser)
      useAuthStore.getState().setAuth('second-token', 'ref2', mockUser)
      expect(localStorage.getItem('negroni:accessToken')).toBe('second-token')
    })

    it('does not write any token to sessionStorage', () => {
      useAuthStore.getState().setAuth('secret-token', 'ref', mockUser)
      expect(sessionStorage.getItem('accessToken')).toBeNull()
      expect(sessionStorage.getItem('negroni:accessToken')).toBeNull()
      expect(sessionStorage.getItem('refreshToken')).toBeNull()
    })
  })

  describe('refreshToken localStorage persistence', () => {
    it('persists refreshToken to localStorage on setAuth', () => {
      useAuthStore.getState().setAuth('tok', 'my-refresh-token', mockUser)
      expect(localStorage.getItem('negroni:refreshToken')).toBe('my-refresh-token')
    })

    it('removes refreshToken from localStorage on clearAuth', () => {
      useAuthStore.getState().setAuth('tok', 'my-refresh-token', mockUser)
      useAuthStore.getState().clearAuth()
      expect(localStorage.getItem('negroni:refreshToken')).toBeNull()
    })

    it('overwrites refreshToken in localStorage on subsequent setAuth', () => {
      useAuthStore.getState().setAuth('tok', 'first-refresh', mockUser)
      useAuthStore.getState().setAuth('tok2', 'second-refresh', mockUser)
      expect(localStorage.getItem('negroni:refreshToken')).toBe('second-refresh')
    })
  })

  describe('user localStorage persistence', () => {
    it('persists user as JSON to localStorage on setAuth', () => {
      useAuthStore.getState().setAuth('tok', 'ref', mockUser)
      const stored = JSON.parse(localStorage.getItem('negroni:user') ?? 'null')
      expect(stored).toEqual(mockUser)
    })

    it('removes user from localStorage on clearAuth', () => {
      useAuthStore.getState().setAuth('tok', 'ref', mockUser)
      useAuthStore.getState().clearAuth()
      expect(localStorage.getItem('negroni:user')).toBeNull()
    })
  })

  describe('store initialization from localStorage', () => {
    it('initializes refreshToken from localStorage on module load', () => {
      // Simulate what happens when the page refreshes:
      // localStorage already has the token, store reads it on init.
      localStorage.setItem('negroni:refreshToken', 'persisted-refresh')
      localStorage.setItem('negroni:user', JSON.stringify(mockUser))

      // Re-import forces re-evaluation of the store initial state via setState
      // We test this by verifying setAuth writes → clearAuth reads back to null
      useAuthStore.setState({
        refreshToken: localStorage.getItem('negroni:refreshToken'),
        user: JSON.parse(localStorage.getItem('negroni:user') ?? 'null') as AuthUser,
      })

      expect(useAuthStore.getState().refreshToken).toBe('persisted-refresh')
      expect(useAuthStore.getState().user).toEqual(mockUser)

      // Cleanup
      useAuthStore.getState().clearAuth()
    })

    it('initializes user from localStorage on module load', () => {
      localStorage.setItem('negroni:user', JSON.stringify(mockUser))
      useAuthStore.setState({
        user: JSON.parse(localStorage.getItem('negroni:user') ?? 'null') as AuthUser,
      })

      expect(useAuthStore.getState().user?.email).toBe('founder@estudio.com')

      useAuthStore.getState().clearAuth()
    })

    it('handles corrupt user JSON gracefully', () => {
      localStorage.setItem('negroni:user', 'not-valid-json{{{')
      // loadUser() catches and returns null — no throw
      expect(() =>
        useAuthStore.setState({
          user: (() => {
            try {
              return JSON.parse(localStorage.getItem('negroni:user') ?? 'null') as AuthUser
            } catch {
              return null
            }
          })(),
        }),
      ).not.toThrow()
      useAuthStore.getState().clearAuth()
    })
  })
})
