// availability-day-row.test.tsx — Tests para el componente de fila de día

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AvailabilityDayRow } from './availability-day-row'
import type { DaySchedule } from '@/types/studio'

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('AvailabilityDayRow', () => {
  const defaultProps = {
    day: 'monday' as const,
    label: 'Lunes',
    value: { enabled: false, openTime: '10:00', closeTime: '20:00' } as DaySchedule,
    onChange: vi.fn(),
    disabled: false,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  // TC-1: Toggle habilita/deshabilita el día
  it('llama onChange cuando se hace click en el toggle', () => {
    render(<AvailabilityDayRow {...defaultProps} />)

    const toggle = screen.getByRole('button', { name: /lunes deshabilitado/i })
    fireEvent.click(toggle)

    expect(defaultProps.onChange).toHaveBeenCalledWith('monday', {
      enabled: true,
      openTime: '10:00',
      closeTime: '20:00',
    })
  })

  // TC-2: Cambio de horario de apertura
  it('llama onChange cuando se cambia el horario de apertura', () => {
    render(<AvailabilityDayRow {...defaultProps} value={{ ...defaultProps.value, enabled: true }} />)

    const openTimeInput = screen.getByDisplayValue('10:00')
    fireEvent.change(openTimeInput, { target: { value: '09:00' } })

    expect(defaultProps.onChange).toHaveBeenCalledWith('monday', {
      enabled: true,
      openTime: '09:00',
      closeTime: '20:00',
    })
  })

  // TC-3: Cambio de horario de cierre
  it('llama onChange cuando se cambia el horario de cierre', () => {
    render(<AvailabilityDayRow {...defaultProps} value={{ ...defaultProps.value, enabled: true }} />)

    const closeTimeInput = screen.getByDisplayValue('20:00')
    fireEvent.change(closeTimeInput, { target: { value: '21:00' } })

    expect(defaultProps.onChange).toHaveBeenCalledWith('monday', {
      enabled: true,
      openTime: '10:00',
      closeTime: '21:00',
    })
  })

  // TC-4: Disabled → toggle no clickeable
  it('no llama onChange cuando disabled es true', () => {
    render(<AvailabilityDayRow {...defaultProps} disabled={true} />)

    const toggle = screen.getByRole('button', { name: /lunes deshabilitado/i })
    fireEvent.click(toggle)

    expect(defaultProps.onChange).not.toHaveBeenCalled()
  })

  // TC-5: Enabled false → inputs deshabilitados visualmente
  it('renderiza inputs deshabilitados cuando enabled es false', () => {
    render(<AvailabilityDayRow {...defaultProps} />)

    const openTimeInput = screen.getByDisplayValue('10:00')
    expect(openTimeInput).toBeDisabled()
  })

  // TC-6: Enabled true → inputs habilidatos
  it('renderiza inputs habilitados cuando enabled es true', () => {
    render(<AvailabilityDayRow {...defaultProps} value={{ ...defaultProps.value, enabled: true }} />)

    const openTimeInput = screen.getByDisplayValue('10:00')
    expect(openTimeInput).not.toBeDisabled()
  })
})
