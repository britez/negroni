import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useSubmitEarlyAccess } from './use-submit-early-access'

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

describe('useSubmitEarlyAccess', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns mutate, isPending, isSuccess, isError', () => {
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })
    expect(typeof result.current.mutate).toBe('function')
    expect(result.current.isPending).toBe(false)
    expect(result.current.isSuccess).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('starts as idle (not pending, not success, not error)', () => {
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })
    expect(result.current.isPending).toBe(false)
    expect(result.current.isSuccess).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('sets isSuccess to true after successful submission', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })

    act(() => {
      result.current.mutate({ email: 'test@test.com', studioName: 'Mi Estudio' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.isPending).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('sets isError to true when response is not ok', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('', { status: 500 }))
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })

    act(() => {
      result.current.mutate({ email: 'test@test.com', studioName: 'Mi Estudio' })
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.isSuccess).toBe(false)
  })

  it('sends the correct payload including optional plan', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })

    act(() => {
      result.current.mutate({ email: 'test@test.com', studioName: 'Mi Estudio', plan: 'pro' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const [, options] = vi.mocked(fetch).mock.lastCall!
    expect(JSON.parse(options?.body as string)).toEqual({
      email: 'test@test.com',
      studioName: 'Mi Estudio',
      plan: 'pro',
    })
  })

  it('sends the correct payload without plan when not provided', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })

    act(() => {
      result.current.mutate({ email: 'test@test.com', studioName: 'Mi Estudio' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const [, options] = vi.mocked(fetch).mock.lastCall!
    const body = JSON.parse(options?.body as string)
    expect(body).not.toHaveProperty('plan')
  })

  it('uses POST method with JSON content-type headers', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const { result } = renderHook(() => useSubmitEarlyAccess(), {
      wrapper: createWrapper(),
    })

    act(() => {
      result.current.mutate({ email: 'test@test.com', studioName: 'Mi Estudio' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const [, options] = vi.mocked(fetch).mock.lastCall!
    expect(options?.method).toBe('POST')
    expect(options?.headers).toMatchObject({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    })
  })
})
