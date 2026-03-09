import { describe, it, expect, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AxiosMockAdapter from 'axios-mock-adapter'
import { api } from '@/lib/axios'
import { useClients } from './use-clients'
import type { Client } from '@/types/client'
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

const MOCK_CLIENTS: Client[] = [
  {
    id: '1',
    studioId: 'studio-1',
    fullName: 'Valentina Gómez',
    email: 'vale@gmail.com',
    phone: '+5491112345678',
    medicalNotes: undefined,
    tags: ['nuevo'],
    linkedUserId: 'user-1',
    createdByUserId: 'creator-1',
    createdAt: '2026-03-08T12:00:00Z',
  },
  {
    id: '2',
    studioId: 'studio-1',
    fullName: 'Lucas Fernández',
    email: undefined,
    phone: undefined,
    medicalNotes: undefined,
    tags: [],
    linkedUserId: undefined,
    createdByUserId: 'creator-1',
    createdAt: '2026-03-07T10:00:00Z',
  },
]

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useClients', () => {
  afterEach(() => {
    mock.reset()
  })

  it('fetches clients for a given studioId', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toHaveLength(2)
    expect(result.current.data?.[0].fullName).toBe('Valentina Gómez')
  })

  it('does not fetch when studioId is empty', () => {
    const { result } = renderHook(() => useClients(''), {
      wrapper: createWrapper(),
    })

    expect(result.current.fetchStatus).toBe('idle')
  })

  it('returns empty filteredClients when query has no data', () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: [] })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    expect(result.current.filteredClients).toEqual([])
  })

  it('initializes searchTerm as empty string', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    expect(result.current.searchTerm).toBe('')
  })

  it('filters clients by fullName when searchTerm is set', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    result.current.setSearchTerm('Valentina')
    await waitFor(() =>
      expect(result.current.filteredClients).toHaveLength(1),
    )
    expect(result.current.filteredClients[0].fullName).toBe('Valentina Gómez')
  })

  it('filters clients by email when searchTerm matches', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    result.current.setSearchTerm('vale@gmail')
    await waitFor(() =>
      expect(result.current.filteredClients).toHaveLength(1),
    )
    expect(result.current.filteredClients[0].email).toBe('vale@gmail.com')
  })

  it('returns all clients when searchTerm is blank', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    result.current.setSearchTerm('   ')
    await waitFor(() =>
      expect(result.current.filteredClients).toHaveLength(2),
    )
  })

  it('is case-insensitive when filtering', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    result.current.setSearchTerm('LUCAS')
    await waitFor(() =>
      expect(result.current.filteredClients).toHaveLength(1),
    )
    expect(result.current.filteredClients[0].fullName).toBe('Lucas Fernández')
  })

  it('handles clients with no email in filter (no crash)', async () => {
    mock.onGet('/studios/studio-1/clients').reply(200, { data: MOCK_CLIENTS })

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    result.current.setSearchTerm('gmail')
    await waitFor(() => expect(result.current.filteredClients).toHaveLength(1))
  })

  it('sets isError when API fails', async () => {
    mock.onGet('/studios/studio-1/clients').reply(500)

    const { result } = renderHook(() => useClients('studio-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
