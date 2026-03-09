import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { ClientForm } from './client-form'
import type { CreateClientApiError } from '../hooks/use-create-client'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function renderForm(overrides: {
  isPending?: boolean
  apiError?: CreateClientApiError | null
  onSubmit?: ReturnType<typeof vi.fn>
  onCancel?: ReturnType<typeof vi.fn>
} = {}) {
  const onSubmit = overrides.onSubmit ?? vi.fn()
  const onCancel = overrides.onCancel ?? vi.fn()
  return {
    onSubmit,
    onCancel,
    ...renderWithProviders(
      <ClientForm
        isPending={overrides.isPending ?? false}
        apiError={overrides.apiError ?? null}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
    ),
  }
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientForm', () => {
  describe('field labels', () => {
    it('renders "Nombre del cliente" label', () => {
      renderForm()
      expect(screen.getByLabelText('Nombre del cliente')).toBeInTheDocument()
    })

    it('renders "Email (opcional)" label', () => {
      renderForm()
      expect(screen.getByLabelText('Email (opcional)')).toBeInTheDocument()
    })

    it('renders "Teléfono (opcional)" label', () => {
      renderForm()
      expect(screen.getByLabelText('Teléfono (opcional)')).toBeInTheDocument()
    })

    it('renders "Notas de salud relevantes" label', () => {
      renderForm()
      expect(screen.getByLabelText('Notas de salud relevantes')).toBeInTheDocument()
    })
  })

  describe('hints', () => {
    it('renders the email hint text', () => {
      renderForm()
      expect(
        screen.getByText(
          'Si tiene cuenta en Negroni, su historial quedará vinculado automáticamente.',
        ),
      ).toBeInTheDocument()
    })

    it('renders the medicalNotes hint text', () => {
      renderForm()
      expect(
        screen.getByText(
          'Alergias, condiciones de piel, medicación. Solo el equipo del estudio puede verlas.',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('submit button', () => {
    it('renders "Registrar cliente" CTA button', () => {
      renderForm()
      expect(
        screen.getByRole('button', { name: 'Registrar cliente' }),
      ).toBeInTheDocument()
    })

    it('shows "Registrando…" text when isPending is true', () => {
      renderForm({ isPending: true })
      expect(screen.getByRole('button', { name: 'Registrando…' })).toBeInTheDocument()
    })

    it('disables the submit button while pending', () => {
      renderForm({ isPending: true })
      expect(screen.getByRole('button', { name: 'Registrando…' })).toBeDisabled()
    })
  })

  describe('cancel button', () => {
    it('renders "Cancelar" button', () => {
      renderForm()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    })

    it('calls onCancel when Cancelar is clicked', async () => {
      const user = userEvent.setup()
      const { onCancel } = renderForm()
      await user.click(screen.getByRole('button', { name: 'Cancelar' }))
      expect(onCancel).toHaveBeenCalledTimes(1)
    })

    it('disables the cancel button while pending', () => {
      renderForm({ isPending: true })
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    })
  })

  describe('validation', () => {
    it('shows validation error when fullName is too short', async () => {
      const user = userEvent.setup()
      renderForm()
      await user.type(screen.getByLabelText('Nombre del cliente'), 'A')
      await user.click(screen.getByRole('button', { name: 'Registrar cliente' }))
      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Ingresá al menos 2 caracteres')
      })
    })

    it('shows validation error when email is invalid', async () => {
      const user = userEvent.setup()
      renderForm()
      await user.type(screen.getByLabelText('Nombre del cliente'), 'Valentina Gómez')
      await user.type(screen.getByLabelText('Email (opcional)'), 'not-an-email')
      await user.click(screen.getByRole('button', { name: 'Registrar cliente' }))
      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Email inválido')
      })
    })

    it('calls onSubmit with correct values when form is valid', async () => {
      const user = userEvent.setup()
      const { onSubmit } = renderForm()
      await user.type(screen.getByLabelText('Nombre del cliente'), 'Valentina Gómez')
      await user.type(screen.getByLabelText('Email (opcional)'), 'vale@gmail.com')
      await user.click(screen.getByRole('button', { name: 'Registrar cliente' }))
      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            fullName: 'Valentina Gómez',
            email: 'vale@gmail.com',
          }),
          expect.anything(),
        )
      })
    })

    it('allows submitting without email (optional field)', async () => {
      const user = userEvent.setup()
      const { onSubmit } = renderForm()
      await user.type(screen.getByLabelText('Nombre del cliente'), 'Cliente Sin Email')
      await user.click(screen.getByRole('button', { name: 'Registrar cliente' }))
      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalled()
      })
    })
  })

  describe('API error feedback', () => {
    it('displays email conflict error message from API', () => {
      renderForm({
        apiError: {
          type: 'email_conflict',
          message: 'Ya hay un cliente con ese email en tu estudio.',
        },
      })
      expect(
        screen.getByText('Ya hay un cliente con ese email en tu estudio.'),
      ).toBeInTheDocument()
    })

    it('displays generic server error message', () => {
      renderForm({
        apiError: { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' },
      })
      expect(screen.getByText('Algo no salió bien. Intentá de nuevo.')).toBeInTheDocument()
    })

    it('does not display email conflict error for server errors', () => {
      renderForm({
        apiError: { type: 'server', message: 'Algo no salió bien. Intentá de nuevo.' },
      })
      expect(
        screen.queryByText('Ya hay un cliente con ese email en tu estudio.'),
      ).not.toBeInTheDocument()
    })
  })
})
