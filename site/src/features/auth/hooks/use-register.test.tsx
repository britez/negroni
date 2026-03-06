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
    it('exposes mutate function', () => {
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })
      expect(typeof result.current.mutate).toBe('function')
    })

    it('starts in idle state', () => {
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })
      expect(result.current.isPending).toBe(false)
      expect(result.current.isSuccess).toBe(false)
      expect(result.current.isError).toBe(false)
    })
  })

  describe('on success', () => {
    it('transitions to isSuccess', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
    })

    it('saves accessToken to Zustand store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(useAuthStore.getState().accessToken).toBe(mockAuthResponse.data.accessToken)
    })

    it('saves refreshToken to Zustand store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(useAuthStore.getState().refreshToken).toBe('refresh-token')
    })

    it('saves user fields from API response', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      const user = useAuthStore.getState().user
      expect(user?.id).toBe('user-uuid')
      expect(user?.email).toBe('founder@estudio.com')
      expect(user?.fullName).toBe('Ana Torres')
    })

    it('extracts studioId from JWT payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(useAuthStore.getState().user?.studioId).toBe('sid')
    })

    it('extracts role from JWT payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(useAuthStore.getState().user?.role).toBe('founder')
    })

    it('navigates to /dashboard after success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard')
    })

    it('does not write tokens to localStorage', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(localStorage.getItem('accessToken')).toBeNull()
    })
  })

  describe('on error', () => {
    it('transitions to isError on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({ response: { status: 500, data: {} } })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isError).toBe(true))
    })

    it('does not call navigate on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({ response: { status: 500, data: {} } })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isError).toBe(true))
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('does not update the auth store on failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({ response: { status: 500, data: {} } })
      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      act(() => { result.current.mutate(validDto) })

      await waitFor(() => expect(result.current.isError).toBe(true))
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })
})

describe('parseRegisterError', () => {
  function makeAxiosError(status: number, message: string | string[]) {
    const err = new Error() as Error & { isAxiosError: boolean; response: unknown }
    err.isAxiosError = true
    // Make it look like an AxiosError — isAxiosError check uses the flag
    Object.setPrototypeOf(err, {
      isAxiosError: true,
    })
    err.response = { status, data: { message } }
    return err
  }

  it('returns email_conflict for 409 with "email" in message', () => {
    const { isAxiosError } = vi.hoisted(() => ({ isAxiosError: vi.fn().mockReturnValue(true) }))
    const error = { isAxiosError: true, response: { status: 409, data: { message: 'A user with this email already exists' } } }
    vi.doMock('axios', () => ({ isAxiosError }))
    const result = parseRegisterError(error)
    expect(result.type).toBe('email_conflict')
  })

  it('returns server error for non-axios errors', () => {
    const result = parseRegisterError(new Error('Network error'))
    expect(result.type).toBe('server')
  })
})
