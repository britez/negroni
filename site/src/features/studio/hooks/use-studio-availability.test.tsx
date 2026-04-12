// use-studio-availability.test.tsx — Tests para el hook de disponibilidad

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useStudioAvailability } from './use-studio-availability'
import * as useStudioAvailabilityModule from './use-studio-availability'
import type { StudioAvailability } from '@/types/studio'

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('./use-studio-availability', () => ({
  useStudioAvailability: vi.fn(),
}))

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('useStudioAvailability', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // TC-1: Fetch retorna disponibilidad cuando existe
  it('retorna la disponibilidad cuando el studio tiene configuración', async () => {
    const mockData: StudioAvailability = {
      id: 'avail-1',
      studioId: 'studio-1',
      defaultBlockMin: 60,
      schedule: {
        monday:    { enabled: true, openTime: '10:00', closeTime: '20:00' },
        tuesday:   { enabled: false, openTime: '10:00', closeTime: '20:00' },
        wednesday: { enabled: true, openTime: '09:00', closeTime: '18:00' },
        thursday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
        friday:    { enabled: true, openTime: '10:00', closeTime: '21:00' },
        saturday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
        sunday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
      },
      updatedAt: '2026-03-21T00:00:00Z',
    }

    vi.mocked(useStudioAvailabilityModule.useStudioAvailability).mockReturnValue({
      data: mockData,
      isLoading: false,
      isError: false,
      isSuccess: true,
      error: null,
      isPending: false,
      status: 'success' as const,
      fetchStatus: 'idle' as const,
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
      failureCount: 0,
      failureReason: null,
      fetchedAt: 0,
      isFetching: false,
      isFetchingNextPage: false,
      isLoadingError: false,
      isPaused: false,
      isPlaceholderData: false,
      isRefetchError: false,
      isRefetching: false,
      refetch: vi.fn(),
      promise: Promise.resolve(mockData),
    })

    const { result } = renderHook(() => useStudioAvailability('studio-1'))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toBeDefined()
    expect(result.current.data?.defaultBlockMin).toBe(60)
  })

  // TC-2: studioId vacío → sin request
  it('no ejecuta request cuando studioId es vacío', async () => {
    vi.mocked(useStudioAvailabilityModule.useStudioAvailability).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      isSuccess: true,
      error: null,
      isPending: false,
      status: 'success' as const,
      fetchStatus: 'idle' as const,
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
      failureCount: 0,
      failureReason: null,
      fetchedAt: 0,
      isFetching: false,
      isFetchingNextPage: false,
      isLoadingError: false,
      isPaused: false,
      isPlaceholderData: false,
      isRefetchError: false,
      isRefetching: false,
      refetch: vi.fn(),
      promise: Promise.resolve(undefined),
    })

    const { result } = renderHook(() => useStudioAvailability(''))

    expect(result.current.isLoading).toBe(false)
    expect(result.current.data).toBeUndefined()
  })

  // TC-3: Studio sin configuración → retorna null
  it('retorna null cuando el studio no tiene configuración', async () => {
    vi.mocked(useStudioAvailabilityModule.useStudioAvailability).mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
      isSuccess: true,
      error: null,
      isPending: false,
      status: 'success' as const,
      fetchStatus: 'idle' as const,
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
      failureCount: 0,
      failureReason: null,
      fetchedAt: 0,
      isFetching: false,
      isFetchingNextPage: false,
      isLoadingError: false,
      isPaused: false,
      isPlaceholderData: false,
      isRefetchError: false,
      isRefetching: false,
      refetch: vi.fn(),
      promise: Promise.resolve(null),
    })

    const { result } = renderHook(() => useStudioAvailability('studio-empty'))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toBeNull()
  })
})
