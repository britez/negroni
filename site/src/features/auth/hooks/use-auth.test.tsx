import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth, parseLoginError } from './use-auth'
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

// /auth/refresh returns only tokens — no user field
const mockRefreshResponse = {
  data: {
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1aWQiLCJzdHVkaW9JZCI6InNpZCIsInJvbGUiOiJmb3VuZGVyIn0.sig',
    refreshToken: 'refresh-token',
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

function makeAxiosError(status: number, data: Record<string, unknown> = {}) {
  return {
    isAxiosError: true,
    response: { status, data },
  }
}

const validLoginDto = { email: 'founder@estudio.com', password: 'Password1!' }

// Builds a fake JWT with a future `exp` claim — isJwtExpired() will return false.
function buildValidJwt(extraPayload: Record<string, unknown> = {}): string {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const toBase64Url = (obj: object) =>
    btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' })
  const payload = toBase64Url({ sub: 'uid', studioId: 'sid', role: 'founder', exp, ...extraPayload })
  return `${header}.${payload}.mock-sig`
}

describe('useAuth', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    useAuthStore.getState().clearAuth()
    vi.mocked(api.post).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  // ── Shape ──────────────────────────────────────────────────────────────────

  describe('shape', () => {
    it('exposes login function', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(typeof result.current.login).toBe('function')
    })

    it('exposes logout function', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(typeof result.current.logout).toBe('function')
    })

    it('exposes user (null when not authenticated)', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.user).toBeNull()
    })

    it('starts with loginPending false', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.loginPending).toBe(false)
    })

    it('starts with loginError null', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.loginError).toBeNull()
    })

    it('starts with logoutPending false', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.logoutPending).toBe(false)
    })
  })

  // ── Silent refresh — no token ──────────────────────────────────────────────

  describe('silent refresh — no refreshToken in store', () => {
    it('sets isChecking to false without calling api', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(vi.mocked(api.post)).not.toHaveBeenCalled()
    })

    it('does not update auth store', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })

  // ── Silent refresh — valid accessToken already in store ─────────────────────────────────

  describe('silent refresh — valid (non-expired) accessToken in store', () => {
    it('sets isChecking to false without calling the API', async () => {
      useAuthStore.getState().setAuth(buildValidJwt(), 'any-refresh', {
        id: 'uid',
        email: 'test@test.com',
        fullName: 'Test User',
        studioId: 'sid',
        role: 'founder',
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(vi.mocked(api.post)).not.toHaveBeenCalled()
    })

    it('keeps the existing auth state intact', async () => {
      const validToken = buildValidJwt()
      useAuthStore.getState().setAuth(validToken, 'any-refresh', {
        id: 'uid',
        email: 'test@test.com',
        fullName: 'Test User',
        studioId: 'sid',
        role: 'founder',
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBe(validToken)
    })
  })

  // ── Silent refresh — with token ────────────────────────────────────────────

  describe('silent refresh — refreshToken in store', () => {
    beforeEach(() => {
      useAuthStore.getState().setAuth('old-access', 'stored-refresh-token', {
        id: 'uid',
        email: 'test@test.com',
        fullName: 'Test User',
        studioId: null,
        role: 'founder',
      })
    })

    it('starts with isChecking = true while awaiting refresh', () => {
      let resolve!: (v: unknown) => void
      vi.mocked(api.post).mockImplementationOnce(() => new Promise((r) => { resolve = r }))

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.isChecking).toBe(true)

      resolve({ data: mockAuthResponse })
    })

    it('calls POST /auth/refresh with refreshToken in body', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockRefreshResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(vi.mocked(api.post)).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'stored-refresh-token',
      })
    })

    it('updates store with new tokens on success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockRefreshResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBe(mockRefreshResponse.data.accessToken)
      expect(useAuthStore.getState().refreshToken).toBe('refresh-token')
    })

    it('preserves the existing user from store on success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockRefreshResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      const user = useAuthStore.getState().user
      // user must be the one seeded in beforeEach, not overwritten
      expect(user?.id).toBe('uid')
      expect(user?.email).toBe('test@test.com')
    })

    it('clears auth on refresh failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(new Error('Token expired'))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
      expect(useAuthStore.getState().accessToken).toBeNull()
      expect(useAuthStore.getState().refreshToken).toBeNull()
    })

    it('sets isChecking to false even after refresh failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(new Error('Token expired'))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isChecking).toBe(false))
    })
  })

  // ── Login — success ────────────────────────────────────────────────────────

  describe('login — success', () => {
    it('saves accessToken to store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(useAuthStore.getState().accessToken).not.toBeNull())
      expect(useAuthStore.getState().accessToken).toBe(mockAuthResponse.data.accessToken)
    })

    it('saves refreshToken to store', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(useAuthStore.getState().refreshToken).not.toBeNull())
      expect(useAuthStore.getState().refreshToken).toBe('refresh-token')
    })

    it('saves user fields from JWT and response', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(useAuthStore.getState().user).not.toBeNull())
      const user = useAuthStore.getState().user
      expect(user?.id).toBe('user-uuid')
      expect(user?.studioId).toBe('sid')
      expect(user?.role).toBe('founder')
    })

    it('navigates to /dashboard', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'))
    })

    it('persists accessToken to localStorage under negroni:accessToken', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      expect(localStorage.getItem('negroni:accessToken')).toBe(mockAuthResponse.data.accessToken)
    })
  })

  // ── Login — error mapping ──────────────────────────────────────────────────

  describe('login — error mapping', () => {
    it('returns invalid_credentials type on 401 generic', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(result.current.loginError?.type).toBe('invalid_credentials')
      expect(result.current.loginError?.message).toBe('El email o la contraseña no son correctos.')
    })

    it('returns no_active_studio type on 401 + NO_ACTIVE_STUDIO code', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401, { code: 'NO_ACTIVE_STUDIO' }))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(result.current.loginError?.type).toBe('no_active_studio')
      expect(result.current.loginError?.message).toMatch(/hola@negroni\.app/)
    })

    it('returns rate_limit type on 429', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(429))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(result.current.loginError?.type).toBe('rate_limit')
    })

    it('returns server type on 500', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(500))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(result.current.loginError?.type).toBe('server')
    })

    it('returns server type on unknown (non-axios) error', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(new Error('Network Error'))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(result.current.loginError?.type).toBe('server')
    })

    it('does not navigate on login failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('does not update store on login failure', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => { result.current.login(validLoginDto) })

      await waitFor(() => expect(result.current.loginError).not.toBeNull())
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })

  // ── Logout ────────────────────────────────────────────────────────────────

  describe('logout', () => {
    beforeEach(() => {
      useAuthStore.getState().setAuth('access-token', 'refresh-token', {
        id: 'uid',
        email: 'test@test.com',
        fullName: 'Test User',
        studioId: 'sid',
        role: 'founder',
      })
    })

    it('clears the auth store', async () => {
      // Must mock BEFORE renderHook so the silent refresh effect finds an implementation
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockRefreshResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      await waitFor(() => expect(result.current.isChecking).toBe(false))

      vi.mocked(api.post).mockReset()

      act(() => { result.current.logout() })

      await waitFor(() => expect(useAuthStore.getState().accessToken).toBeNull())
      expect(useAuthStore.getState().refreshToken).toBeNull()
      expect(useAuthStore.getState().user).toBeNull()
    })

    it('navigates to /login', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockRefreshResponse })
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      await waitFor(() => expect(result.current.isChecking).toBe(false))

      vi.mocked(api.post).mockReset()
      mockNavigate.mockReset()

      act(() => { result.current.logout() })

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
    })
  })

  // ── parseLoginError unit tests ─────────────────────────────────────────────

  describe('parseLoginError', () => {
    it('handles non-axios error', () => {
      expect(parseLoginError(new Error('oops')).type).toBe('server')
    })

    it('handles axios 401 generic', () => {
      expect(parseLoginError(makeAxiosError(401)).type).toBe('invalid_credentials')
    })

    it('handles axios 401 + NO_ACTIVE_STUDIO', () => {
      expect(parseLoginError(makeAxiosError(401, { code: 'NO_ACTIVE_STUDIO' })).type).toBe(
        'no_active_studio',
      )
    })

    it('handles axios 429', () => {
      expect(parseLoginError(makeAxiosError(429)).type).toBe('rate_limit')
    })

    it('handles axios 500', () => {
      expect(parseLoginError(makeAxiosError(500)).type).toBe('server')
    })
  })
})

