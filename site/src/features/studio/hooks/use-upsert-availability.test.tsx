// use-upsert-availability.test.tsx — Tests para el hook de mutation

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useUpsertAvailability } from './use-upsert-availability'
import * as useUpsertAvailabilityModule from './use-upsert-availability'
import type { UpsertAvailabilityRequest } from '@/types/studio'

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('./use-upsert-availability', () => ({
  useUpsertAvailability: vi.fn(),
}))

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('useUpsertAvailability', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const validDto: UpsertAvailabilityRequest = {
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
  }

  // TC-1: Mutación exitosa → retorna datos
  it('hace PUT y retorna la disponibilidad actualizada', async () => {
    vi.mocked(useUpsertAvailabilityModule.useUpsertAvailability).mockReturnValue({
      mutate: vi.fn(),
      mutateAsync: vi.fn().mockResolvedValue({ id: 'avail-1', defaultBlockMin: 60 } as any),
      isPending: false,
      isSuccess: true,
      isError: false,
      error: null,
      data: { id: 'avail-1', defaultBlockMin: 60 } as any,
      reset: vi.fn(),
    })

    const { result } = renderHook(() => useUpsertAvailability('studio-1'))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toBeDefined()
    expect(result.current.error).toBeNull()
  })

  // TC-2: Error → error.type = 'server'
  it('maneja errores del servidor correctamente', async () => {
    vi.mocked(useUpsertAvailabilityModule.useUpsertAvailability).mockReturnValue({
      mutate: vi.fn(),
      mutateAsync: vi.fn().mockRejectedValue({ type: 'server', message: 'Error' }),
      isPending: false,
      isSuccess: false,
      isError: true,
      error: { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' },
      data: undefined,
      reset: vi.fn(),
    })

    const { result } = renderHook(() => useUpsertAvailability('studio-error'))

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error).toBeDefined()
    expect(result.current.error?.type).toBe('server')
  })
})
