import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { LoginForm } from './login-form'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/use-auth-store'

vi.mock('@/lib/axios', () => ({
  api: { post: vi.fn() },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockAuthResponse = {
  data: {
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1aWQiLCJzdHVkaW9JZCI6InNpZCIsInJvbGUiOiJmb3VuZGVyIn0.sig',
    refreshToken: 'refresh-token',
    user: {
      id: 'user-uuid',
      email: 'test@test.com',
      fullName: 'Test User',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  },
}

function makeAxiosError(status: number, data: Record<string, unknown> = {}) {
  return Object.assign(new Error('AxiosError'), {
    isAxiosError: true,
    response: { status, data },
  })
}

async function fillAndSubmit(email = 'test@test.com', password = 'Password1!') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Contraseña'), password)
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
  return user
}

describe('LoginForm', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    vi.mocked(api.post).mockReset()
    useAuthStore.getState().clearAuth()
  })

  describe('rendering', () => {
    it('renders email input', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
    })

    it('renders password input', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByLabelText('Contraseña')).toBeInTheDocument()
    })

    it('renders submit button "Entrar"', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    })

    it('renders password toggle button', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toBeInTheDocument()
    })

    it('does not show an error banner initially', () => {
      renderWithProviders(<LoginForm />)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('validation', () => {
    it('shows email error when submitting with invalid email', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'not-an-email')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Entrar' }))

      await waitFor(() => expect(screen.getByText('Email inválido')).toBeInTheDocument())
    })

    it('shows password error when submitting with empty password', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: 'Entrar' }))

      await waitFor(() =>
        expect(screen.getByText('La contraseña es requerida')).toBeInTheDocument(),
      )
    })

    it('email field has aria-invalid when error is present', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Email'), 'bad')
      await user.type(screen.getByLabelText('Contraseña'), 'secret')
      await user.click(screen.getByRole('button', { name: 'Entrar' }))

      await waitFor(() =>
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true'),
      )
    })

    it('does not call api.post when validation fails', async () => {
      renderWithProviders(<LoginForm />)
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Entrar' }))

      await waitFor(() => expect(screen.getByText('Email inválido')).toBeInTheDocument())
      expect(vi.mocked(api.post)).not.toHaveBeenCalled()
    })
  })

  describe('loading state', () => {
    it('submit button shows "Entrando..." while loading', async () => {
      vi.mocked(api.post).mockImplementationOnce(() => new Promise(() => {}))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() => expect(screen.getByText('Entrando...')).toBeInTheDocument())
    })

    it('submit button is disabled while loading', async () => {
      vi.mocked(api.post).mockImplementationOnce(() => new Promise(() => {}))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(screen.getByRole('button', { name: /entrando/i })).toBeDisabled(),
      )
    })
  })

  describe('on success', () => {
    it('navigates to /dashboard after successful login', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'))
    })

    it('does not show an error banner on success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('on error — API error banner', () => {
    it('shows invalid_credentials message on 401 generic', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(
          screen.getByText('El email o la contraseña no son correctos.'),
        ).toBeInTheDocument(),
      )
    })

    it('error banner has role="alert"', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() => expect(screen.getAllByRole('alert').length).toBeGreaterThan(0))
    })

    it('shows no_active_studio message on 401 + NO_ACTIVE_STUDIO code', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(
        makeAxiosError(401, { code: 'NO_ACTIVE_STUDIO' }),
      )
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(screen.getByText(/hola@negroni\.app/)).toBeInTheDocument(),
      )
    })

    it('shows rate_limit message on 429', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(429))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(screen.getByText(/Demasiados intentos/)).toBeInTheDocument(),
      )
    })

    it('shows server error message on 500', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(500))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(screen.getByText(/Algo no salió bien/)).toBeInTheDocument(),
      )
    })

    it('does not navigate on error', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(screen.getByText('El email o la contraseña no son correctos.')).toBeInTheDocument(),
      )
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('keeps the form visible after error', async () => {
      vi.mocked(api.post).mockRejectedValueOnce(makeAxiosError(401))
      renderWithProviders(<LoginForm />)

      await fillAndSubmit()

      await waitFor(() =>
        expect(screen.getByText('El email o la contraseña no son correctos.')).toBeInTheDocument(),
      )
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
    })
  })
})
