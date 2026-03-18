import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TattooWorkCard } from './tattoo-work-card'
import type { TattooWork } from '@/types/client'

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MINIMAL_WORK: TattooWork = {
  id: 'work-1',
  studioId: 'studio-1',
  clientId: 'client-1',
  description: 'Dragon sleeve',
  status: 'draft',
  createdByUserId: 'user-1',
  createdAt: '2026-03-10T12:00:00Z',
}

const FULL_WORK: TattooWork = {
  ...MINIMAL_WORK,
  id: 'work-2',
  artistId: 'artist-1',
  bodyArea: 'Brazo derecho',
  style: 'japones',
  estimatedSessions: 3,
  estimatedBudget: 45000,
  notes: 'Notas internas que no se muestran',
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('TattooWorkCard', () => {
  it('renders without crash with minimal fields', () => {
    render(<TattooWorkCard work={MINIMAL_WORK} />)
    expect(screen.getByText('Dragon sleeve')).toBeInTheDocument()
    expect(screen.getByText('Consulta')).toBeInTheDocument()
  })

  it('renders all fields when provided', () => {
    render(<TattooWorkCard work={FULL_WORK} />)
    expect(screen.getByText('Dragon sleeve')).toBeInTheDocument()
    expect(screen.getByText('Brazo derecho')).toBeInTheDocument()
    expect(screen.getByText('Japonés')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  // TC UI-10
  it('formats estimatedBudget 45000 with ARS thousands separator', () => {
    render(<TattooWorkCard work={FULL_WORK} />)
    // Intl.NumberFormat('es-AR').format(45000) → "45.000"
    const budgetElement = screen.getByText(/45[.,]000/)
    expect(budgetElement).toBeInTheDocument()
  })

  it('does not render notes', () => {
    render(<TattooWorkCard work={FULL_WORK} />)
    expect(
      screen.queryByText('Notas internas que no se muestran'),
    ).not.toBeInTheDocument()
  })

  it('does not render empty bodyArea/style chips when absent', () => {
    render(<TattooWorkCard work={MINIMAL_WORK} />)
    expect(screen.queryByText('Brazo derecho')).not.toBeInTheDocument()
  })

  it('renders a time element with createdAt', () => {
    render(<TattooWorkCard work={MINIMAL_WORK} />)
    const time = document.querySelector('time')
    expect(time).toBeInTheDocument()
    expect(time?.getAttribute('datetime')).toBe('2026-03-10T12:00:00Z')
  })
})
