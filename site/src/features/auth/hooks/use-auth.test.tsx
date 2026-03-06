import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth } from './use-auth'

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

describe('useAuth', () => {
  describe('shape', () => {
    it('exposes a login mutation object', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(typeof result.current.login.mutate).toBe('function')
    })

    it('exposes a register mutation object', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(typeof result.current.register.mutate).toBe('function')
    })

    it('login starts in idle state', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.login.isPending).toBe(false)
      expect(result.current.login.isSuccess).toBe(false)
      expect(result.current.login.isError).toBe(false)
    })

    it('register starts in idle state', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })
      expect(result.current.register.isPending).toBe(false)
      expect(result.current.register.isSuccess).toBe(false)
      expect(result.current.register.isError).toBe(false)
    })
  })

  describe('login mutation', () => {
    it('transitions to isSuccess after calling login.mutate', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => {
        result.current.login.mutate({ email: 'test@test.com', password: 'secret' })
      })

      await waitFor(() => expect(result.current.login.isSuccess).toBe(true))
    })

    it('login does not affect register state', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => {
        result.current.login.mutate({ email: 'test@test.com', password: 'secret' })
      })

      await waitFor(() => expect(result.current.login.isSuccess).toBe(true))
      expect(result.current.register.isSuccess).toBe(false)
    })
  })

  describe('register mutation', () => {
    it('transitions to isSuccess after calling register.mutate', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => {
        result.current.register.mutate({
          fullName: 'Valentina Torres',
          email: 'val@estudio.com',
          password: 'Password1',
          studioName: 'Black Mamba',
          studioSlug: 'black-mamba',
          acceptTerms: true,
        })
      })

      await waitFor(() => expect(result.current.register.isSuccess).toBe(true))
    })

    it('register does not affect login state', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      act(() => {
        result.current.register.mutate({
          fullName: 'Valentina Torres',
          email: 'val@estudio.com',
          password: 'Password1',
          studioName: 'Black Mamba',
          studioSlug: 'black-mamba',
          acceptTerms: true,
        })
      })

      await waitFor(() => expect(result.current.register.isSuccess).toBe(true))
      expect(result.current.login.isSuccess).toBe(false)
    })
  })
})

