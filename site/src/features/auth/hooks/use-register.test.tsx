import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useRegister, parseRegisterError } from './use-register'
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
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1aWQiLCJzdHVkaW9JZCI6InNpZCIsInJvbGUiOiJmb3VuZGVyIn0.sig',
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
  fullName: 'Ana Torres',
  studioName: 'Ink Studio',
  studioSlug: 'ink-studio',
}

describe('useRegister', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    useAuthStore.getState().clearAuth()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('shape', () => {
    it('exposes a register function', () => {
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })
      expect(typeof result.current.register).toBe('function')
    })

    it('starts with isPending false and no error', () => {
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })
      expect(result.current.isPending).toBe(false)
      expect(result.current.error).toBeNull()
    })
  })

  describe('on success', () => {
    it('saves accessToken to Zustand store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(useAuthStore.getState().accessToken).not.toBeNull())
      expect(useAuthStore.getState().accessToken).toBe(mockAuthResponse.data.accessToken)
    })

    it('saves refreshToken to Zustand store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(useAuthStore.getState().refreshToken).not.toBeNull())
      expect(useAuthStore.getState().refreshToken).toBe('refresh-token')
    })

    it('saves user fields from API response', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      const user = useAuthStore.getState().user
      expect(user?.id).toBe('user-uuid')
      expect(user?.email).toBe('founder@estudio.com')
      expect(user?.fullName).toBe('Ana Torres')
    })

    it('extracts studioId from JWT payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      expect(useAuthStore.getState().user?.studioId).toBe('sid')
    })

    it('extracts role from JWT payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      expect(useAuthStore.getState().user?.role).toBe('founder')
    })

    it('navigates to /dashboard', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'))
    })

    it('does not write tokens to localStorage', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      expect(localStorage.getItem('accessToken')).toBeNull()
    })
  })

  describe('on error', () => {
    it('sets error on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({ isAxiosError: true, response: { status: 500, data: {} } })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
    })

    it('does not call navigate on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({ isAxiosError: true, response: { status: 500, data: {} } })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('does not update the auth store on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({ isAxiosError: true, response: { status: 500, data: {} } })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(useAuthStore.getState().accessToken).toBeNull()
    })

    it('exposes email_conflict error type on 409 email', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 409, data: { message: 'A user with this email already exists' } },
      })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('email_conflict')
    })

    it('exposes slug_conflict error type on 409 slug', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 409, data: { message: 'Studio slug already in use' } },
      })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('slug_conflict')
    })

    it('exposes rate_limit error type on 429', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 429, data: { message: 'Too many requests' } },
      })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('rate_limit')
    })

    it('exposes server error type on 500', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 500, data: {} },
      })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.register(validDto) })

      await waitFor(() => expect(result.current.error).not.toBeNull())
      expect(result.current.error?.type).toBe('server')
    })
  })
})

describe('parseRegisterError', () => {
  function makeAxiosLike(status: number, message: string) {
    return { isAxiosError: true, response: { status, data: { message } } }
  }

  it('returns email_conflict for 409 with "email" in message', () => {
    expect(parseRegisterError(makeAxiosLike(409, 'A user with this email already exists')).type).toBe('email_conflict')
  })

  it('returns slug_conflict for 409 with "slug" in message', () => {
    expect(parseRegisterError(makeAxiosLike(409, 'Studio slug already in use')).type).toBe('slug_conflict')
  })

  it('returns rate_limit for 429', () => {
    expect(parseRegisterError(makeAxiosLike(429, 'Too many requests')).type).toBe('rate_limit')
  })

  it('returns server for 500', () => {
    expect(parseRegisterError(makeAxiosLike(500, '')).type).toBe('server')
  })

  it('returns server for non-axios errors', () => {
    expect(parseRegisterError(new Error('Network error')).type).toBe('server')
  })
})
