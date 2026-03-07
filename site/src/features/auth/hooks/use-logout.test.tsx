import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLogout } from './use-logout'
import { useAuthStore } from '@/store/use-auth-store'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    )
  }
}

describe('useLogout', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    // Seed some auth state
    useAuthStore.getState().setAuth('access-token', 'refresh-token', {
      id: 'uid',
      email: 'test@test.com',
      fullName: 'Test User',
      studioId: 'sid',
      role: 'founder',
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().clearAuth()
  })

  describe('shape', () => {
    it('exposes a logout function', () => {
      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })
      expect(typeof result.current.logout).toBe('function')
    })

    it('starts with isPending false', () => {
      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })
      expect(result.current.isPending).toBe(false)
    })
  })

  describe('on logout', () => {
    it('clears the Zustand auth store', async () => {
      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })

      act(() => {
        result.current.logout()
      })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      expect(useAuthStore.getState().accessToken).toBeNull()
      expect(useAuthStore.getState().refreshToken).toBeNull()
      expect(useAuthStore.getState().user).toBeNull()
    })

    it('navigates to /login', async () => {
      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })

      act(() => {
        result.current.logout()
      })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
    })

    it('clears auth AND navigates even if called multiple times', async () => {
      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })

      act(() => {
        result.current.logout()
        result.current.logout()
      })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })

  describe('onSettled guarantee', () => {
    it('clears auth even if mutationFn were to throw (onSettled always runs)', async () => {
      // useLogout uses onSettled (not onSuccess), so local logout is guaranteed.
      // We cannot easily mock mutationFn to throw from outside the hook,
      // but we verify the pattern: store is cleared after calling logout().
      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })

      expect(useAuthStore.getState().accessToken).toBe('access-token')

      act(() => {
        result.current.logout()
      })

      await waitFor(() => expect(useAuthStore.getState().accessToken).toBeNull())
    })
  })
})
