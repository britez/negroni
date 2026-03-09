import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AxiosMockAdapter from 'axios-mock-adapter'
import { api } from '@/lib/axios'
import { useCreateClient } from './use-create-client'
import type { Client } from '@/types/client'
import type { ReactNode } from 'react'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const mock = new AxiosMockAdapter(api)

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

const MOCK_CLIENT: Client = {
  id: 'new-id',
  studioId: 'studio-1',
  fullName: 'Valentina Gómez',
  email: 'vale@gmail.com',
  phone: undefined,
  medicalNotes: undefined,
  tags: [],
  linkedUserId: undefined,
  createdByUserId: 'creator-1',
  createdAt: '2026-03-08T12:00:00Z',
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useCreateClient', () => {
  afterEach(() => {
    mock.reset()
    vi.clearAllMocks()
  })

  it('creates a client successfully', async () => {
    mock.onPost('/studios/studio-1/clients').reply(201, { data: MOCK_CLIENT })

    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1' }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({ fullName: 'Valentina Gómez', email: 'vale@gmail.com' })
    })

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.error).toBeNull()
  })

  it('calls onSuccess callback after successful creation', async () => {
    mock.onPost('/studios/studio-1/clients').reply(201, { data: MOCK_CLIENT })
    const onSuccess = vi.fn()

    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1', onSuccess }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({ fullName: 'Valentina Gómez' })
    })

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1))
  })

  it('returns email_conflict error on 409 CLIENT_EMAIL_CONFLICT', async () => {
    mock.onPost('/studios/studio-1/clients').reply(409, {
      error: 'CLIENT_EMAIL_CONFLICT',
      message: 'Ya existe un cliente con el email "vale@gmail.com" en este estudio.',
      email: 'vale@gmail.com',
    })

    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1' }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({ fullName: 'Valentina Gómez', email: 'vale@gmail.com' })
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error?.type).toBe('email_conflict')
    expect(result.current.error?.message).toBe('Ya hay un cliente con ese email en tu estudio.')
  })

  it('returns server error on non-409 API failures', async () => {
    mock.onPost('/studios/studio-1/clients').reply(500)

    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1' }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({ fullName: 'Valentina Gómez' })
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error?.type).toBe('server')
  })

  it('returns server error for non-axios errors', async () => {
    mock.onPost('/studios/studio-1/clients').networkError()

    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1' }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({ fullName: 'Valentina Gómez' })
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error?.type).toBe('server')
  })

  it('isPending is false initially', () => {
    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1' }),
      { wrapper: createWrapper() },
    )

    expect(result.current.isPending).toBe(false)
  })

  it('does not call onSuccess on error', async () => {
    mock.onPost('/studios/studio-1/clients').reply(409, {
      error: 'CLIENT_EMAIL_CONFLICT',
      email: 'vale@gmail.com',
    })
    const onSuccess = vi.fn()

    const { result } = renderHook(
      () => useCreateClient({ studioId: 'studio-1', onSuccess }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({ fullName: 'Valentina Gómez', email: 'vale@gmail.com' })
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
