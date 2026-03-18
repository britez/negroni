import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TattooWorkStatusBadge } from './tattoo-work-status-badge'
import type { TattooWorkStatus } from '@/types/client'

// TC UI-5
describe('TattooWorkStatusBadge', () => {
  it('renders "Consulta" for draft status', () => {
    render(<TattooWorkStatusBadge status="draft" />)
    expect(screen.getByText('Consulta')).toBeInTheDocument()
  })

  it('renders "Presupuestado" for quoted status', () => {
    render(<TattooWorkStatusBadge status="quoted" />)
    expect(screen.getByText('Presupuestado')).toBeInTheDocument()
  })

  it('renders "Turno agendado" for scheduled status', () => {
    render(<TattooWorkStatusBadge status="scheduled" />)
    expect(screen.getByText('Turno agendado')).toBeInTheDocument()
  })

  it('renders "En proceso" for in_progress status', () => {
    render(<TattooWorkStatusBadge status="in_progress" />)
    expect(screen.getByText('En proceso')).toBeInTheDocument()
  })

  it('renders "Terminado" for completed status', () => {
    render(<TattooWorkStatusBadge status="completed" />)
    expect(screen.getByText('Terminado')).toBeInTheDocument()
  })

  it('renders "Cancelado" for cancelled status', () => {
    render(<TattooWorkStatusBadge status="cancelled" />)
    expect(screen.getByText('Cancelado')).toBeInTheDocument()
  })

  it('renders all 6 statuses without crash', () => {
    const statuses: TattooWorkStatus[] = [
      'draft',
      'quoted',
      'scheduled',
      'in_progress',
      'completed',
      'cancelled',
    ]
    const labels = [
      'Consulta',
      'Presupuestado',
      'Turno agendado',
      'En proceso',
      'Terminado',
      'Cancelado',
    ]

    statuses.forEach((status, i) => {
      const { unmount } = render(<TattooWorkStatusBadge status={status} />)
      expect(screen.getByText(labels[i])).toBeInTheDocument()
      unmount()
    })
  })
})
