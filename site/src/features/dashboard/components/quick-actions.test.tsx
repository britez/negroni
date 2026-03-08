import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QuickActions } from './quick-actions'

describe('QuickActions', () => {
  it('renders the section title', () => {
    render(<QuickActions />)
    expect(screen.getByText('Acciones rápidas')).toBeInTheDocument()
  })

  it('renders 4 action cards', () => {
    render(<QuickActions />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(4)
  })

  it('renders each action label', () => {
    render(<QuickActions />)
    expect(screen.getByText('+ Nuevo turno')).toBeInTheDocument()
    expect(screen.getByText('+ Nuevo cliente')).toBeInTheDocument()
    expect(screen.getByText('+ Invitar artista')).toBeInTheDocument()
    expect(screen.getByText('Ver reportes')).toBeInTheDocument()
  })

  it('renders "Próximamente" badge for each unavailable action', () => {
    render(<QuickActions />)
    const badges = screen.getAllByText('Próximamente')
    // All 4 actions are unavailable in this phase
    expect(badges).toHaveLength(4)
  })

  it('marks unavailable actions with aria-disabled="true"', () => {
    render(<QuickActions />)
    const buttons = screen.getAllByRole('button')
    buttons.forEach((btn) => {
      expect(btn).toHaveAttribute('aria-disabled', 'true')
    })
  })

  it('applies cursor-not-allowed to unavailable cards', () => {
    render(<QuickActions />)
    const buttons = screen.getAllByRole('button')
    buttons.forEach((btn) => {
      expect(btn.className).toContain('cursor-not-allowed')
    })
  })

  it('renders action icons', () => {
    render(<QuickActions />)
    expect(screen.getByText('🗓️')).toBeInTheDocument()
    expect(screen.getByText('👤')).toBeInTheDocument()
    expect(screen.getByText('🎨')).toBeInTheDocument()
    expect(screen.getByText('📊')).toBeInTheDocument()
  })

  it('renders a 2-col / 4-col responsive grid', () => {
    render(<QuickActions />)
    const region = screen.getByRole('region', { name: 'Acciones rápidas' })
    const grid = region.querySelector('.grid') as HTMLElement
    expect(grid.className).toContain('grid-cols-2')
    expect(grid.className).toContain('lg:grid-cols-4')
  })
})
