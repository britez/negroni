import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLogin } from './use-login'
import { useRegister } from './use-register'

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

describe('useLogin', () => {
  it('starts in idle state', () => {
    const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })
    expect(result.current.isPending).toBe(false)
    expect(result.current.isSuccess).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('exposes a mutate function', () => {
    const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })
    expect(typeof result.current.mutate).toBe('function')
  })

  it('transitions to isSuccess after calling mutate', async () => {
    const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

    act(() => {
      result.current.mutate({ email: 'test@test.com', password: 'secret' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('isPending is false after success', async () => {
    const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

    act(() => {
      result.current.mutate({ email: 'test@test.com', password: 'secret' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.isPending).toBe(false)
  })
})

describe('useRegister', () => {
  it('starts in idle state', () => {
    const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })
    expect(result.current.isPending).toBe(false)
    expect(result.current.isSuccess).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('exposes a mutate function', () => {
    const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })
    expect(typeof result.current.mutate).toBe('function')
  })

  it('transitions to isSuccess after calling mutate', async () => {
    const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

    act(() => {
      result.current.mutate({
        fullName: 'Valentina Torres',
        email: 'val@estudio.com',
        password: 'Password1',
        studioName: 'Black Mamba',
        acceptTerms: true,
      })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('isPending is false after success', async () => {
    const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

    act(() => {
      result.current.mutate({
        fullName: 'Valentina Torres',
        email: 'val@estudio.com',
        password: 'Password1',
        studioName: 'Black Mamba',
        acceptTerms: true,
      })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.isPending).toBe(false)
  })
})
