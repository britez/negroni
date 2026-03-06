import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { PasswordInput } from './password-input'

describe('PasswordInput', () => {
  describe('rendering', () => {
    it('renders an input of type password by default', () => {
      render(<PasswordInput aria-label="Contraseña" />)
      expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password')
    })

    it('renders toggle button with "Mostrar" label by default', () => {
      render(<PasswordInput aria-label="Contraseña" />)
      expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toBeInTheDocument()
    })

    it('does not render error when error prop is not provided', () => {
      render(<PasswordInput aria-label="Contraseña" />)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('renders error message when error prop is provided', () => {
      render(<PasswordInput aria-label="Contraseña" error="La contraseña es requerida" />)
      expect(screen.getByRole('alert')).toHaveTextContent('La contraseña es requerida')
    })
  })

  describe('show/hide toggle', () => {
    it('changes input type to text when "Mostrar" is clicked', async () => {
      render(<PasswordInput aria-label="Contraseña" />)
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))

      expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')
    })

    it('changes button label to "Ocultar contraseña" after showing', async () => {
      render(<PasswordInput aria-label="Contraseña" />)
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))

      expect(screen.getByRole('button', { name: 'Ocultar contraseña' })).toBeInTheDocument()
    })

    it('toggles back to password type when "Ocultar" is clicked', async () => {
      render(<PasswordInput aria-label="Contraseña" />)
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
      await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))

      expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password')
    })

    it('button is type="button" to avoid accidental form submission', () => {
      render(<PasswordInput aria-label="Contraseña" />)
      expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toHaveAttribute(
        'type',
        'button',
      )
    })
  })
})
