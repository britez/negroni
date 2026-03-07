import axios from 'axios'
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

// Forward errors — token refresh handled in a future US (F-102.2)
api.interceptors.response.use(
  (res) => res,
  (error) => Promise.reject(error),
)
