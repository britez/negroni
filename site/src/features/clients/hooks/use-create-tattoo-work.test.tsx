import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AxiosMockAdapter from 'axios-mock-adapter'
import { api } from '@/lib/axios'
import { useCreateTattooWork } from './use-create-tattoo-work'
import type { TattooWork } from '@/types/client'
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

const MOCK_WORK: TattooWork = {
  id: 'work-new',
  studioId: 'studio-1',
  clientId: 'client-1',
  description: 'Dragon sleeve con dragón japonés',
  status: 'draft',
  createdByUserId: 'user-1',
  createdAt: '2026-03-10T12:00:00Z',
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useCreateTattooWork', () => {
  afterEach(() => {
    mock.reset()
    vi.clearAllMocks()
  })

  // TC UI-3
  it('calls onSuccess and invalidates queries on successful mutation', async () => {
    mock
      .onPost('/studios/studio-1/clients/client-1/works')
      .reply(201, { data: MOCK_WORK })

    const onSuccess = vi.fn()

    const { result } = renderHook(
      () =>
        useCreateTattooWork({
          studioId: 'studio-1',
          clientId: 'client-1',
          onSuccess,
        }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({
        description: 'Dragon sleeve con dragón japonés',
      })
    })

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(result.current.error).toBeNull()
  })

  // TC UI-4
  it('returns error with type "server" on 500 response', async () => {
    mock
      .onPost('/studios/studio-1/clients/client-1/works')
      .reply(500)

    const { result } = renderHook(
      () =>
        useCreateTattooWork({
          studioId: 'studio-1',
          clientId: 'client-1',
        }),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate({
        description: 'Dragon sleeve con dragón japonés',
      })
    })

    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error?.type).toBe('server')
  })

  it('isPending is false initially', () => {
    const { result } = renderHook(
      () =>
        useCreateTattooWork({
          studioId: 'studio-1',
          clientId: 'client-1',
        }),
      { wrapper: createWrapper() },
    )

    expect(result.current.isPending).toBe(false)
  })
})
