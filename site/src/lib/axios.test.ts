import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { api } from './axios'
import { useAuthStore } from '@/store/use-auth-store'

// Mock window.location.href assignment
const mockLocationHref = vi.fn()
Object.defineProperty(window, 'location', {
  value: { ...window.location, set href(v: string) { mockLocationHref(v) } },
  writable: true,
})

const mockAxios = new MockAdapter(api)

const seedAuth = (accessToken = 'access-token', refreshToken = 'refresh-token') => {
  useAuthStore.getState().setAuth(accessToken, refreshToken, {
    id: 'uid',
    email: 'test@test.com',
    fullName: 'Test User',
    studioId: 'sid',
    role: 'founder',
  })
}

describe('axios interceptor', () => {
  beforeEach(() => {
    mockAxios.reset()
    useAuthStore.getState().clearAuth()
    mockLocationHref.mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('request interceptor', () => {
    it('injects Authorization header when accessToken is in store', async () => {
      seedAuth('my-access-token')
      mockAxios.onGet('/test').reply(200, { ok: true })

      await api.get('/test')

      const request = mockAxios.history.get[0]
      expect(request.headers?.Authorization).toBe('Bearer my-access-token')
    })

    it('does not inject Authorization header when no accessToken', async () => {
      mockAxios.onGet('/test').reply(200, { ok: true })

      await api.get('/test')

      const request = mockAxios.history.get[0]
      expect(request.headers?.Authorization).toBeUndefined()
    })
  })

  describe('response interceptor — successful responses', () => {
    it('passes through 200 responses without modification', async () => {
      mockAxios.onGet('/test').reply(200, { data: 'ok' })

      const res = await api.get('/test')
      expect(res.data).toEqual({ data: 'ok' })
    })
  })

  describe('response interceptor — 401 handling', () => {
    it('attempts token refresh on 401', async () => {
      seedAuth()
      mockAxios.onGet('/protected').replyOnce(401).onGet('/protected').reply(200, { ok: true })
      mockAxios.onPost('/auth/refresh').reply(200, {
        data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
      })

      const res = await api.get('/protected')
      expect(res.data).toEqual({ ok: true })
      expect(mockAxios.history.post.some((r) => r.url === '/auth/refresh')).toBe(true)
    })

    it('sends refreshToken in body to /auth/refresh', async () => {
      seedAuth('old-access', 'my-refresh-token')
      mockAxios.onGet('/protected').replyOnce(401).onGet('/protected').reply(200, { ok: true })
      mockAxios.onPost('/auth/refresh').reply(200, {
        data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
      })

      await api.get('/protected')

      const refreshCall = mockAxios.history.post.find((r) => r.url === '/auth/refresh')
      expect(JSON.parse(refreshCall!.data)).toEqual({ refreshToken: 'my-refresh-token' })
    })

    it('updates store with new tokens after successful refresh', async () => {
      seedAuth()
      mockAxios.onGet('/protected').replyOnce(401).onGet('/protected').reply(200, { ok: true })
      mockAxios.onPost('/auth/refresh').reply(200, {
        data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
      })

      await api.get('/protected')

      expect(useAuthStore.getState().accessToken).toBe('new-access')
      expect(useAuthStore.getState().refreshToken).toBe('new-refresh')
    })

    it('does not retry more than once (_retry flag)', async () => {
      seedAuth()
      // Both the original and retry return 401 → should not loop
      mockAxios.onGet('/protected').reply(401)
      mockAxios.onPost('/auth/refresh').reply(200, {
        data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
      })

      await expect(api.get('/protected')).rejects.toMatchObject({ response: { status: 401 } })
    })

    it('clears auth and redirects to /login when no refreshToken in store', async () => {
      // No auth seeded — no refreshToken
      mockAxios.onGet('/protected').reply(401)

      await expect(api.get('/protected')).rejects.toBeDefined()
      expect(useAuthStore.getState().accessToken).toBeNull()
      expect(mockLocationHref).toHaveBeenCalledWith('/login')
    })

    it('clears auth and redirects to /login when refresh call fails', async () => {
      seedAuth()
      mockAxios.onGet('/protected').reply(401)
      mockAxios.onPost('/auth/refresh').reply(401, { message: 'Refresh token expired' })

      await expect(api.get('/protected')).rejects.toBeDefined()
      expect(useAuthStore.getState().accessToken).toBeNull()
      expect(mockLocationHref).toHaveBeenCalledWith('/login')
    })
  })

  describe('response interceptor — non-401 errors', () => {
    it('propagates 429 error without refresh attempt', async () => {
      seedAuth()
      mockAxios.onGet('/test').reply(429, { message: 'Too Many Requests' })

      await expect(api.get('/test')).rejects.toMatchObject({ response: { status: 429 } })
      expect(mockAxios.history.post.length).toBe(0)
    })

    it('propagates 500 error without refresh attempt', async () => {
      seedAuth()
      mockAxios.onGet('/test').reply(500, { message: 'Internal Server Error' })

      await expect(api.get('/test')).rejects.toMatchObject({ response: { status: 500 } })
      expect(mockAxios.history.post.length).toBe(0)
    })
  })
})
