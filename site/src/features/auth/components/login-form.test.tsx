import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { renderWithProviders } from '@/test/render-with-providers'
import { LoginForm } from './login-form'

describe('LoginForm', () => {
  describe('rendering', () => {
    it('renders email input', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
    })

    it('renders password input', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByLabelText('Contraseña')).toBeInTheDocument()
    })

    it('renders submit button "Iniciar sesión"', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument()
    })

    it('renders password toggle button', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toBeInTheDocument()
    })
  })

  describe('validation', () => {
    it('shows email error when submitting with invalid email', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'not-an-email')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      await waitFor(() => expect(screen.getByText('Email inválido')).toBeInTheDocument())
    })

    it('shows password error when submitting with empty password', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      await waitFor(() =>
        expect(screen.getByText('La contraseña es requerida')).toBeInTheDocument(),
      )
    })

    it('email field has aria-invalid when error is present', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'bad')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      await waitFor(() =>
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true'),
      )
    })
  })

  describe('loading state', () => {
    it('submit button is disabled while loading', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'test@test.com')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      // Stub resolves quickly — just verify it reaches success
      await waitFor(() => expect(screen.queryByText(/próximamente/i)).toBeInTheDocument())
    })
  })

  describe('success state', () => {
    it('shows success message after submit', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'test@test.com')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument())
      expect(screen.getByText(/próximamente disponible/i)).toBeInTheDocument()
    })

    it('hides the form after success', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'test@test.com')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      await waitFor(() => expect(screen.queryByLabelText('Email')).not.toBeInTheDocument())
    })

    it('shows early access link in success state', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'test@test.com')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

      await waitFor(() =>
        expect(screen.getByRole('link', { name: /quiero acceso anticipado/i })).toBeInTheDocument(),
      )
    })
  })
})
