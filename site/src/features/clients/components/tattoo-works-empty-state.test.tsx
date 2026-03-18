import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TattooWorksEmptyState } from './tattoo-works-empty-state'

// TC UI-9
describe('TattooWorksEmptyState', () => {
  it('renders the empty state message', () => {
    render(<TattooWorksEmptyState onRegister={vi.fn()} />)
    expect(
      screen.getByText('Este cliente todavía no tiene trabajos registrados'),
    ).toBeInTheDocument()
  })

  it('renders the CTA button', () => {
    render(<TattooWorksEmptyState onRegister={vi.fn()} />)
    expect(
      screen.getByRole('button', { name: 'Registrar el primer trabajo' }),
    ).toBeInTheDocument()
  })

  it('calls onRegister once when CTA is clicked', async () => {
    const onRegister = vi.fn()
    const user = userEvent.setup()
    render(<TattooWorksEmptyState onRegister={onRegister} />)

    await user.click(
      screen.getByRole('button', { name: 'Registrar el primer trabajo' }),
    )

    expect(onRegister).toHaveBeenCalledTimes(1)
  })
})
