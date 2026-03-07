import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useSilentRefresh } from './use-silent-refresh'
import { useAuthStore } from '@/store/use-auth-store'
import { api } from '@/lib/axios'

vi.mock('@/lib/axios', () => ({
  api: { post: vi.fn() },
}))

const mockAuthResponse = {
  data: {
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1aWQiLCJzdHVkaW9JZCI6InNpZCIsInJvbGUiOiJmb3VuZGVyIn0.sig',
    refreshToken: 'new-refresh-token',
    user: {
      id: 'user-uuid',
      email: 'founder@estudio.com',
      fullName: 'Ana Torres',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  },
}

describe('useSilentRefresh', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth()
    vi.mocked(api.post).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('initial state', () => {
    it('starts with isChecking = true while awaiting refresh', async () => {
      // Seed a refreshToken so the async path runs
      useAuthStore.getState().setAuth('old-access', 'stored-refresh-token', {
        id: 'uid',
        email: 'test@test.com',
        fullName: 'Test User',
        studioId: null,
        role: 'founder',
      })
      // Never-resolving promise keeps isChecking = true
      let resolvePost!: (v: unknown) => void
      vi.mocked(api.post).mockImplementationOnce(
        () => new Promise((res) => { resolvePost = res }),
      )

      const { result } = renderHook(() => useSilentRefresh())
      expect(result.current.isChecking).toBe(true)

      // Cleanup: resolve to avoid open handles
      resolvePost({ data: mockAuthResponse })
    })
  })

  describe('when no refreshToken in store', () => {
    it('sets isChecking to false without calling api', async () => {
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(vi.mocked(api.post)).not.toHaveBeenCalled()
    })

    it('does not update auth store', async () => {
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })

  describe('when refreshToken is in store', () => {
    beforeEach(() => {
      useAuthStore.getState().setAuth('old-access', 'stored-refresh-token', {
        id: 'uid',
        email: 'test@test.com',
        fullName: 'Test User',
        studioId: null,
        role: 'founder',
      })
    })

    it('calls POST /auth/refresh with refreshToken in body', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(vi.mocked(api.post)).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'stored-refresh-token',
      })
    })

    it('updates accessToken in store on success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBe(mockAuthResponse.data.accessToken)
    })

    it('updates refreshToken in store on success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().refreshToken).toBe('new-refresh-token')
    })

    it('updates user in store on success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      const user = useAuthStore.getState().user
      expect(user?.id).toBe('user-uuid')
      expect(user?.email).toBe('founder@estudio.com')
      expect(user?.studioId).toBe('sid')
      expect(user?.role).toBe('founder')
    })

    it('sets isChecking to false after success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
    })

    it('clears auth on refresh failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(new Error('Token expired'))
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBeNull()
      expect(useAuthStore.getState().refreshToken).toBeNull()
      expect(useAuthStore.getState().user).toBeNull()
    })

    it('sets isChecking to false even after refresh failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(new Error('Token expired'))
      const { result } = renderHook(() => useSilentRefresh())

      await waitFor(() => expect(result.current.isChecking).toBe(false))
    })
  })
})
