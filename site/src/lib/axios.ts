import axios, { isAxiosError } from 'axios'
import { useAuthStore } from '@/store/use-auth-store'

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: true,
})

// Inject accessToken on every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ─── Token refresh interceptor (F-102.2) ────────────────────────────────────
// Queue-based pattern: while a refresh is in flight, all new 401s are queued.
// Once the refresh resolves the queue is flushed and all requests are retried.
// On refresh failure: clear auth + redirect to /login.

let isRefreshing = false
let pendingQueue: Array<(token: string) => void> = []

function flushQueue(token: string) {
  pendingQueue.forEach((resolve) => resolve(token))
  pendingQueue = []
}

function clearQueue() {
  pendingQueue = []
}

api.interceptors.response.use(
  (res) => res,
  async (error: unknown) => {
    if (!isAxiosError(error)) return Promise.reject(error)

    const originalRequest = error.config as (typeof error.config & { _retry?: boolean }) | undefined
    const status = error.response?.status

    // Only intercept 401s that have not already been retried
    // and skip the refresh endpoint itself to avoid infinite loops
    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(error)
    }

    const refreshToken = useAuthStore.getState().refreshToken

    // No refresh token — cannot refresh, clear and redirect
    if (!refreshToken) {
      useAuthStore.getState().clearAuth()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    // If a refresh is already in flight, queue this request
    if (isRefreshing) {
      return new Promise<string>((resolve) => {
        pendingQueue.push(resolve)
      }).then((newToken) => {
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
        }
        originalRequest._retry = true
        return api(originalRequest)
      })
    }

    // Start the refresh
    originalRequest._retry = true
    isRefreshing = true

    try {
      const { data } = await api.post<{
        data: { accessToken: string; refreshToken: string }
      }>('/auth/refresh', { refreshToken })

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = data.data

      // Update store — preserve existing user, just rotate tokens
      const currentUser = useAuthStore.getState().user
      if (currentUser) {
        useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, currentUser)
      }

      flushQueue(newAccessToken)

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
      }

      return api(originalRequest)
    } catch {
      clearQueue()
      useAuthStore.getState().clearAuth()
      window.location.href = '/login'
      return Promise.reject(error)
    } finally {
      isRefreshing = false
    }
  },
)
