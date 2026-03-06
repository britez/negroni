import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderWithQuery } from '@/test/render-with-query'
import { EarlyAccessForm } from './early-access-form'

describe('EarlyAccessForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    window.history.pushState({}, '', '/')
  })

  describe('rendering', () => {
    it('renders email field with correct placeholder', () => {
      renderWithQuery(<EarlyAccessForm />)
      expect(screen.getByPlaceholderText('hola@mi-estudio.com')).toBeInTheDocument()
    })

    it('renders studio name field with correct placeholder', () => {
      renderWithQuery(<EarlyAccessForm />)
      expect(screen.getByPlaceholderText('Black Mamba Tattoo Studio')).toBeInTheDocument()
    })

    it('renders submit button with correct label', () => {
      renderWithQuery(<EarlyAccessForm />)
      expect(
        screen.getByRole('button', { name: /quiero acceso anticipado/i }),
      ).toBeInTheDocument()
    })

    it('email field has type="email"', () => {
      renderWithQuery(<EarlyAccessForm />)
      expect(screen.getByPlaceholderText('hola@mi-estudio.com')).toHaveAttribute('type', 'email')
    })

    it('email field has aria-label', () => {
      renderWithQuery(<EarlyAccessForm />)
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
    })

    it('studio name field has aria-label', () => {
      renderWithQuery(<EarlyAccessForm />)
      expect(screen.getByLabelText('Nombre del estudio')).toBeInTheDocument()
    })
  })

  describe('validation', () => {
    it('shows email error when submitting with invalid email', async () => {
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'not-an-email')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Mi Estudio')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText('Email inválido')).toBeInTheDocument()
      })
    })

    it('shows studio name error when name is too short', async () => {
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'test@test.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'A')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText('Mínimo 2 caracteres')).toBeInTheDocument()
      })
    })

    it('shows studio name error when name exceeds 80 characters', async () => {
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'test@test.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'A'.repeat(81))
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText('Máximo 80 caracteres')).toBeInTheDocument()
      })
    })

    it('email field has aria-invalid when email error is present', async () => {
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'bad')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Mi Estudio')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
      })
    })
  })

  describe('submission — success', () => {
    it('replaces form with success message after successful submission', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText(/te avisamos cuando abramos/i)).toBeInTheDocument()
      })
    })

    it('shows Instagram link in success state', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        const link = screen.getByRole('link', { name: /@negroni\.app/i })
        expect(link).toHaveAttribute('href', 'https://instagram.com/negroni.app')
      })
    })

    it('hides the form after successful submission', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.queryByPlaceholderText('hola@mi-estudio.com')).not.toBeInTheDocument()
      })
    })
  })

  describe('submission — error', () => {
    it('shows generic error message when submission fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('', { status: 500 }))
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText('Algo salió mal, intentá de nuevo.')).toBeInTheDocument()
      })
    })

    it('preserves form data after failed submission', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('', { status: 500 }))
      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText('Algo salió mal, intentá de nuevo.')).toBeInTheDocument()
      })

      expect(screen.getByPlaceholderText('hola@mi-estudio.com')).toHaveValue('founder@estudio.com')
      expect(screen.getByPlaceholderText('Black Mamba Tattoo Studio')).toHaveValue('Black Mamba Tattoo')
    })
  })

  describe('submission — loading', () => {
    it('disables button during pending submission', async () => {
      let resolveRequest!: (value: Response) => void
      const pendingPromise = new Promise<Response>((resolve) => {
        resolveRequest = resolve
      })
      vi.mocked(fetch).mockReturnValueOnce(pendingPromise)

      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByRole('button')).toBeDisabled()
      })

      resolveRequest(new Response('{}', { status: 200 }))
      // await cleanup so React finishes processing the success state before test ends
      await waitFor(() => expect(screen.queryByText(/enviando/i)).not.toBeInTheDocument())
    })

    it('shows "Enviando..." text during pending submission', async () => {
      let resolveRequest!: (value: Response) => void
      const pendingPromise = new Promise<Response>((resolve) => {
        resolveRequest = resolve
      })
      vi.mocked(fetch).mockReturnValueOnce(pendingPromise)

      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      await waitFor(() => {
        expect(screen.getByText(/enviando/i)).toBeInTheDocument()
      })

      resolveRequest(new Response('{}', { status: 200 }))
      // await cleanup so React finishes processing the success state before test ends
      await waitFor(() => expect(screen.queryByText(/enviando/i)).not.toBeInTheDocument())
    })
  })

  describe('plan from URL', () => {
    it('sends plan parameter when present in URL search params', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))
      window.history.pushState({}, '', '/?plan=pro')

      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      // Wait for success state — guarantees fetch was called and mutation completed
      await waitFor(() => expect(screen.getByText(/te avisamos cuando abramos/i)).toBeInTheDocument())

      const [, options] = vi.mocked(fetch).mock.lastCall!
      expect(JSON.parse(options?.body as string)).toEqual({
        email: 'founder@estudio.com',
        studioName: 'Black Mamba Tattoo',
        plan: 'pro',
      })
    })

    it('does not send plan parameter when URL has no plan param', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response('{}', { status: 200 }))

      renderWithQuery(<EarlyAccessForm />)
      const user = userEvent.setup()

      await user.type(screen.getByPlaceholderText('hola@mi-estudio.com'), 'founder@estudio.com')
      await user.type(screen.getByPlaceholderText('Black Mamba Tattoo Studio'), 'Black Mamba Tattoo')
      await user.click(screen.getByRole('button', { name: /quiero acceso anticipado/i }))

      // Wait for success state — guarantees fetch was called and mutation completed
      await waitFor(() => expect(screen.getByText(/te avisamos cuando abramos/i)).toBeInTheDocument())

      const [, options] = vi.mocked(fetch).mock.lastCall!
      const body = JSON.parse(options?.body as string)
      expect(body).toEqual({ email: 'founder@estudio.com', studioName: 'Black Mamba Tattoo' })
      expect(body).not.toHaveProperty('plan')
    })
  })
})
