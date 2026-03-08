import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KpiCard } from './kpi-card'

describe('KpiCard', () => {
  it('renders the icon', () => {
    render(<KpiCard icon="💰" label="Ingresos hoy" value="$45.000" />)
    expect(screen.getByText('💰')).toBeInTheDocument()
  })

  it('renders the label', () => {
    render(<KpiCard icon="💰" label="Ingresos hoy" value="$45.000" />)
    expect(screen.getByText('Ingresos hoy')).toBeInTheDocument()
  })

  it('renders the value in large bold text', () => {
    render(<KpiCard icon="💰" label="Ingresos hoy" value="$45.000" />)
    const value = screen.getByText('$45.000')
    expect(value.tagName).toBe('P')
    expect(value.className).toContain('text-2xl')
    expect(value.className).toContain('font-bold')
  })

  describe('trend', () => {
    it('renders trend text when provided', () => {
      render(
        <KpiCard
          icon="💰"
          label="Ingresos hoy"
          value="$45.000"
          trend={{ text: '+12% vs ayer', direction: 'up' }}
        />,
      )
      expect(screen.getByText('+12% vs ayer')).toBeInTheDocument()
    })

    it('does not render trend section when not provided', () => {
      render(<KpiCard icon="🎨" label="Artistas activos" value="3 artistas" />)
      expect(screen.queryByRole('paragraph', { hidden: true })).not.toHaveTextContent(/%/)
    })

    it('applies emerald color for up trend', () => {
      render(
        <KpiCard
          icon="💰"
          label="Ingresos"
          value="$45.000"
          trend={{ text: '+12%', direction: 'up' }}
        />,
      )
      const trend = screen.getByText('+12%')
      expect(trend.className).toContain('text-emerald-400')
    })

    it('applies red color for down trend', () => {
      render(
        <KpiCard
          icon="💰"
          label="Ingresos"
          value="$10.000"
          trend={{ text: '-5%', direction: 'down' }}
        />,
      )
      const trend = screen.getByText('-5%')
      expect(trend.className).toContain('text-red-400')
    })

    it('applies zinc color for neutral trend', () => {
      render(
        <KpiCard
          icon="🗓️"
          label="Turnos"
          value="6 turnos"
          trend={{ text: '3 completados, 3 pendientes', direction: 'neutral' }}
        />,
      )
      const trend = screen.getByText('3 completados, 3 pendientes')
      expect(trend.className).toContain('text-zinc-400')
    })
  })

  it('applies cursor-default class (not clickable)', () => {
    const { container } = render(<KpiCard icon="💰" label="Ingresos" value="$45.000" />)
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('cursor-default')
  })
})
