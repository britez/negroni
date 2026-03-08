import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AppointmentStatusBadge } from './appointment-status-badge'
import type { AppointmentStatus } from '../data/mock-data'

describe('AppointmentStatusBadge', () => {
  const cases: Array<{ status: AppointmentStatus; label: string; colorClass: string }> = [
    { status: 'pending',     label: 'Pendiente',  colorClass: 'bg-zinc-700' },
    { status: 'confirmed',   label: 'Confirmado', colorClass: 'bg-blue-900' },
    { status: 'in_progress', label: 'En curso',   colorClass: 'bg-orange-900' },
    { status: 'completed',   label: 'Completado', colorClass: 'bg-emerald-900' },
    { status: 'cancelled',   label: 'Cancelado',  colorClass: 'bg-red-900' },
  ]

  it.each(cases)('renders "$label" for status "$status"', ({ status, label }) => {
    render(<AppointmentStatusBadge status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it.each(cases)('applies color class "$colorClass" for status "$status"', ({ status, colorClass }) => {
    render(<AppointmentStatusBadge status={status} />)
    const badge = screen.getByText(/.+/)
    expect(badge.className).toContain(colorClass)
  })

  it('renders a <span> element', () => {
    const { container } = render(<AppointmentStatusBadge status="pending" />)
    expect(container.firstChild?.nodeName).toBe('SPAN')
  })

  it('applies rounded-full pill styling', () => {
    render(<AppointmentStatusBadge status="confirmed" />)
    const badge = screen.getByText('Confirmado')
    expect(badge.className).toContain('rounded-full')
  })
})
