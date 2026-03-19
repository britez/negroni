import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { TattooWorksEmptyState } from './tattoo-works-empty-state'

// TC UI-9
describe('TattooWorksEmptyState', () => {
  it('renders the empty state message', () => {
    renderWithProviders(<TattooWorksEmptyState clientId="client-1" />)
    expect(
      screen.getByText('Este cliente todavía no tiene trabajos registrados'),
    ).toBeInTheDocument()
  })

  it('renders the CTA link pointing to the new work page', () => {
    renderWithProviders(<TattooWorksEmptyState clientId="client-1" />)
    const link = screen.getByRole('link', { name: 'Registrar el primer trabajo' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/clientes/client-1/trabajos/nuevo')
  })
})
