import { describe, it, expect, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AxiosMockAdapter from 'axios-mock-adapter'
import { api } from '@/lib/axios'
import { useTattooWorks } from './use-tattoo-works'
import type { TattooWork } from '@/types/client'
import type { ReactNode } from 'react'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const mock = new AxiosMockAdapter(api)

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

const MOCK_WORKS: TattooWork[] = [
  {
    id: 'work-1',
    studioId: 'studio-1',
    clientId: 'client-1',
    description: 'Dragon sleeve',
    status: 'draft',
    createdByUserId: 'user-1',
    createdAt: '2026-03-10T12:00:00Z',
  },
  {
    id: 'work-2',
    studioId: 'studio-1',
    clientId: 'client-1',
    description: 'Mariposa en el hombro',
    status: 'quoted',
    createdByUserId: 'user-1',
    createdAt: '2026-03-11T12:00:00Z',
  },
]

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useTattooWorks', () => {
  afterEach(() => {
    mock.reset()
  })

  // TC UI-1
  it('fetches tattoo works and returns array of 2', async () => {
    mock
      .onGet('/studios/studio-1/clients/client-1/works')
      .reply(200, { data: MOCK_WORKS })

    const { result } = renderHook(
      () => useTattooWorks({ studioId: 'studio-1', clientId: 'client-1' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toHaveLength(2)
    expect(result.current.data?.[0].description).toBe('Dragon sleeve')
  })

  // TC UI-2
  it('does not fetch when studioId is empty', () => {
    const { result } = renderHook(
      () => useTattooWorks({ studioId: '', clientId: 'client-1' }),
      { wrapper: createWrapper() },
    )

    expect(result.current.fetchStatus).toBe('idle')
    expect(mock.history.get.length).toBe(0)
  })

  it('does not fetch when clientId is empty', () => {
    const { result } = renderHook(
      () => useTattooWorks({ studioId: 'studio-1', clientId: '' }),
      { wrapper: createWrapper() },
    )

    expect(result.current.fetchStatus).toBe('idle')
    expect(mock.history.get.length).toBe(0)
  })
})
