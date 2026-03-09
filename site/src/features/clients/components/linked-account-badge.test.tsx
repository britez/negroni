import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LinkedAccountBadge } from './linked-account-badge'

describe('LinkedAccountBadge', () => {
  it('renders nothing when linkedUserId is undefined', () => {
    const { container } = render(<LinkedAccountBadge linkedUserId={undefined} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the badge text when linkedUserId is provided', () => {
    render(<LinkedAccountBadge linkedUserId="user-123" />)
    expect(screen.getByText('Cuenta Negroni vinculada')).toBeInTheDocument()
  })

  it('renders the tooltip with the correct text', () => {
    render(<LinkedAccountBadge linkedUserId="user-123" />)
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toContain('Este cliente tiene una cuenta activa en Negroni')
    expect(tooltip.textContent).toContain('portal de clientes')
  })

  it('renders a checkmark icon', () => {
    render(<LinkedAccountBadge linkedUserId="user-123" />)
    const svgs = document.querySelectorAll('svg[aria-hidden="true"]')
    expect(svgs.length).toBeGreaterThan(0)
  })

  it('applies amber color styles to the badge', () => {
    render(<LinkedAccountBadge linkedUserId="user-123" />)
    const badge = screen.getByText('Cuenta Negroni vinculada').closest('span')
    expect(badge?.className).toContain('amber')
  })
})
