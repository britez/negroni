import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ClientsEmptyState } from './clients-empty-state'

describe('ClientsEmptyState', () => {
  it('renders the empty state message', () => {
    render(<ClientsEmptyState />)
    expect(screen.getByText('Todavía no registraste ningún cliente')).toBeInTheDocument()
  })

  it('renders a descriptive subtitle', () => {
    render(<ClientsEmptyState />)
    expect(screen.getByText(/Empezá creando la ficha/)).toBeInTheDocument()
  })

  it('renders the CTA button when onRegister is provided', () => {
    render(<ClientsEmptyState onRegister={vi.fn()} />)
    expect(
      screen.getByRole('button', { name: 'Registrar el primer cliente' }),
    ).toBeInTheDocument()
  })

  it('does not render the CTA button when onRegister is not provided', () => {
    render(<ClientsEmptyState />)
    expect(
      screen.queryByRole('button', { name: 'Registrar el primer cliente' }),
    ).not.toBeInTheDocument()
  })

  it('calls onRegister when CTA button is clicked', async () => {
    const onRegister = vi.fn()
    const user = userEvent.setup()
    render(<ClientsEmptyState onRegister={onRegister} />)
    await user.click(screen.getByRole('button', { name: 'Registrar el primer cliente' }))
    expect(onRegister).toHaveBeenCalledTimes(1)
  })

  it('renders an icon element', () => {
    render(<ClientsEmptyState />)
    expect(screen.getByText('👤')).toBeInTheDocument()
  })
})
