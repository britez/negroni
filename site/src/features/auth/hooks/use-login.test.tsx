import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLogin, parseLoginError } from './use-login'
import { useAuthStore } from '@/store/use-auth-store'
import { api } from '@/lib/axios'

vi.mock('@/lib/axios', () => ({
  api: { post: vi.fn() },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockAuthResponse = {
  data: {
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1aWQiLCJzdHVkaW9JZCI6InNpZCIsInJvbGUiOiJmb3VuZGVyIn0.sig',
    refreshToken: 'refresh-token',
    user: {
      id: 'user-uuid',
      email: 'founder@estudio.com',
      fullName: 'Ana Torres',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  },
}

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

const validDto = {
  email: 'founder@estudio.com',
  password: 'Password1!',
}

function makeAxiosError(status: number, data: Record<string, unknown> = {}) {
  return {
    isAxiosError: true,
    response: { status, data },
  }
}

describe('useLogin', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    useAuthStore.getState().clearAuth()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('shape', () => {
    it('exposes a login function', () => {
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })
      expect(typeof result.current.login).toBe('function')
    })

    it('starts with isPending false and no error', () => {
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })
      expect(result.current.isPending).toBe(false)
      expect(result.current.error).toBeNull()
    })
  })

  describe('on success', () => {
    it('saves accessToken to Zustand store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(useAuthStore.getState().accessToken).not.toBeNull())
      expect(useAuthStore.getState().accessToken).toBe(mockAuthResponse.data.accessToken)
    })

    it('saves refreshToken to Zustand store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(useAuthStore.getState().refreshToken).not.toBeNull())
      expect(useAuthStore.getState().refreshToken).toBe('refresh-token')
    })

    it('saves user fields from API response', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      const user = useAuthStore.getState().user
      expect(user?.id).toBe('user-uuid')
      expect(user?.email).toBe('founder@estudio.com')
      expect(user?.fullName).toBe('Ana Torres')
    })

    it('extracts studioId from JWT payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      expect(useAuthStore.getState().user?.studioId).toBe('sid')
    })

    it('extracts role from JWT payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      expect(useAuthStore.getState().user?.role).toBe('founder')
    })

    it('navigates to /dashboard', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'))
    })

    it('does not write tokens to localStorage', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      expect(localStorage.getItem('accessToken')).toBeNull()
    })
  })

  describe('on error — error mapping', () => {
    it('returns invalid_credentials type on 401 generic', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('invalid_credentials')
      expect(result.current.error?.message).toBe('El email o la contraseña no son correctos.')
    })

    it('returns no_active_studio type on 401 with NO_ACTIVE_STUDIO code', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(
        makeAxiosError(401, { code: 'NO_ACTIVE_STUDIO' }),
      )
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('no_active_studio')
      expect(result.current.error?.message).toMatch(/hola@negroni\.app/)
    })

    it('returns rate_limit type on 429', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(429))
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('rate_limit')
      expect(result.current.error?.message).toMatch(/Demasiados intentos/)
    })

    it('returns server type on 500', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(500))
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('server')
    })

    it('returns server type on unknown error', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(new Error('Network Error'))
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('server')
    })

    it('does not call navigate on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('does not update Zustand store on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      act(() => {
        result.current.login(validDto)
      })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })

  describe('parseLoginError unit tests', () => {
    it('handles non-axios error', () => {
      const err = parseLoginError(new Error('oops'))
      expect(err.type).toBe('server')
    })

    it('handles axios 401 generic', () => {
      const err = parseLoginError(makeAxiosError(401))
      expect(err.type).toBe('invalid_credentials')
    })

    it('handles axios 401 + NO_ACTIVE_STUDIO', () => {
      const err = parseLoginError(makeAxiosError(401, { code: 'NO_ACTIVE_STUDIO' }))
      expect(err.type).toBe('no_active_studio')
    })

    it('handles axios 429', () => {
      const err = parseLoginError(makeAxiosError(429))
      expect(err.type).toBe('rate_limit')
    })

    it('handles axios 500', () => {
      const err = parseLoginError(makeAxiosError(500))
      expect(err.type).toBe('server')
    })
  })
})
