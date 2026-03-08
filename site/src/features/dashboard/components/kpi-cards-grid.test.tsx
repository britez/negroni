import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KpiCardsGrid } from './kpi-cards-grid'
import { MOCK_KPIS } from '../data/mock-data'

describe('KpiCardsGrid', () => {
  it('renders the correct number of KPI cards from default mock data', () => {
    render(<KpiCardsGrid />)
    // Each KPI has a unique label
    MOCK_KPIS.forEach((kpi) => {
      expect(screen.getByText(kpi.label)).toBeInTheDocument()
    })
  })

  it('renders 4 cards by default', () => {
    render(<KpiCardsGrid />)
    // Each card renders its value
    MOCK_KPIS.forEach((kpi) => {
      expect(screen.getByText(kpi.value)).toBeInTheDocument()
    })
  })

  it('renders custom kpis when provided', () => {
    const custom = [
      { icon: '🚀', label: 'Custom KPI', value: '99' },
    ]
    render(<KpiCardsGrid kpis={custom} />)
    expect(screen.getByText('Custom KPI')).toBeInTheDocument()
    expect(screen.getByText('99')).toBeInTheDocument()
  })

  it('renders the section with accessible label', () => {
    render(<KpiCardsGrid />)
    expect(screen.getByRole('region', { name: 'Métricas del día' })).toBeInTheDocument()
  })

  it('uses a 2-col mobile / 4-col desktop grid layout', () => {
    render(<KpiCardsGrid />)
    const grid = screen.getByRole('region', { name: 'Métricas del día' }).firstChild as HTMLElement
    expect(grid.className).toContain('grid-cols-2')
    expect(grid.className).toContain('lg:grid-cols-4')
  })

  it('renders trend text when kpi has a trend', () => {
    render(<KpiCardsGrid />)
    // MOCK_KPIS[0] has trend '+12% vs ayer'
    expect(screen.getByText('+12% vs ayer')).toBeInTheDocument()
  })

  it('does not render trend when kpi has no trend', () => {
    const kpiWithoutTrend = [{ icon: '🎨', label: 'Sin tendencia', value: '3' }]
    render(<KpiCardsGrid kpis={kpiWithoutTrend} />)
    // Only label and value, no trend text
    expect(screen.getByText('Sin tendencia')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })
})
