import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { RegisterForm } from './register-form'
import { api } from '@/lib/axios'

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
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1aWQiLCJzdHVkaW9JZCI6InNpZCIsInJvbGUiOiJmb3VuZGVyIn0.sig',
    refreshToken: 'refresh-token',
    user: {
      id: 'user-uuid',
      email: 'ana@inkstudio.com',
      fullName: 'Ana Torres',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  },
}

const validData = {
  fullName: 'Ana Torres',
  email: 'ana@inkstudio.com',
  password: 'Secure123',
  studioName: 'Ink Studio',
}

async function fillForm(overrides: Partial<typeof validData> = {}) {
  const user = userEvent.setup()
  const data = { ...validData, ...overrides }

  if (data.fullName) await user.type(screen.getByLabelText(/nombre completo/i), data.fullName)
  if (data.email) await user.type(screen.getByLabelText(/email/i), data.email)
  if (data.password) await user.type(screen.getByLabelText(/^contraseña/i), data.password)
  if (data.studioName) await user.type(screen.getByLabelText(/nombre del estudio/i), data.studioName)
  await user.click(screen.getByLabelText(/acepto los términos/i))

  return user
}

describe('RegisterForm', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    vi.mocked(api.post).mockReset()
  })

  it('renders all fields', () => {
    renderWithProviders(<RegisterForm />)

    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^contraseña/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/nombre del estudio/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/dirección web/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/acepto los términos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /crear mi estudio/i })).toBeInTheDocument()
  })

  it('renders the negroni.app/ slug prefix', () => {
    renderWithProviders(<RegisterForm />)
    expect(screen.getByText('negroni.app/')).toBeInTheDocument()
  })

  it('renders the slug helper text', () => {
    renderWithProviders(<RegisterForm />)
    expect(screen.getByText(/así te van a encontrar/i)).toBeInTheDocument()
  })

  it('shows validation errors on empty submit', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)
    })
  })

  it('validates fullName minimum length', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/nombre completo/i), 'A')
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/ingresá tu nombre completo/i)).toBeInTheDocument()
    })
  })

  it('validates email format', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/email/i), 'not-an-email')
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/email inválido/i)).toBeInTheDocument()
    })
  })

  it('validates password minimum length', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^contraseña/i), 'short')
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/mínimo 8 caracteres/i)).toBeInTheDocument()
    })
  })

  it('validates password requires uppercase', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^contraseña/i), 'lowercase1')
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/al menos una mayúscula/i)).toBeInTheDocument()
    })
  })

  it('validates password requires a number', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^contraseña/i), 'NoNumbers')
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/al menos un número/i)).toBeInTheDocument()
    })
  })

  it('validates studioName minimum length', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/nombre del estudio/i), 'A')
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/ingresá el nombre de tu estudio/i)).toBeInTheDocument()
    })
  })

  it('validates acceptTerms must be checked', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    // Fill all fields but not the checkbox
    await user.type(screen.getByLabelText(/nombre completo/i), validData.fullName)
    await user.type(screen.getByLabelText(/email/i), validData.email)
    await user.type(screen.getByLabelText(/^contraseña/i), validData.password)
    await user.type(screen.getByLabelText(/nombre del estudio/i), validData.studioName)
    await user.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByText(/debés aceptar los términos/i)).toBeInTheDocument()
    })
  })

  it('shows password strength indicator while typing', async () => {
    renderWithProviders(<RegisterForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/^contraseña/i), 'Secure123')

    expect(screen.getByText(/fuerte/i)).toBeInTheDocument()
  })

  describe('slug auto-generation', () => {
    it('auto-generates slug from studioName', async () => {
      renderWithProviders(<RegisterForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText(/nombre del estudio/i), 'Ink Studio')

      await waitFor(() => {
        expect(screen.getByLabelText(/dirección web/i)).toHaveValue('ink-studio')
      })
    })

    it('slug field is editable by the user', async () => {
      renderWithProviders(<RegisterForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText(/nombre del estudio/i), 'Ink Studio')
      const slugInput = screen.getByLabelText(/dirección web/i)
      await user.clear(slugInput)
      await user.type(slugInput, 'mi-custom-slug')

      expect(slugInput).toHaveValue('mi-custom-slug')
    })

    it('does not override slug after user edits it', async () => {
      renderWithProviders(<RegisterForm />)
      const user = userEvent.setup()

      await user.type(screen.getByLabelText(/nombre del estudio/i), 'Ink')
      const slugInput = screen.getByLabelText(/dirección web/i)
      await user.clear(slugInput)
      await user.type(slugInput, 'custom')

      // Type more in studio name — slug should NOT be overridden
      await user.type(screen.getByLabelText(/nombre del estudio/i), ' Studio')

      expect(slugInput).toHaveValue('custom')
    })
  })

  describe('successful submission', () => {
    it('navigates to /dashboard after success', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'))
    })

    it('sends studioSlug in the request payload', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      const [, payload] = vi.mocked(api.post).mock.lastCall!
      expect((payload as Record<string, unknown>).studioSlug).toBeDefined()
    })

    it('does not send acceptTerms to the API', async () => {
      vi.mocked(api.post).mockResolvedValueOnce({ data: mockAuthResponse })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
      const [, payload] = vi.mocked(api.post).mock.lastCall!
      expect((payload as Record<string, unknown>).acceptTerms).toBeUndefined()
    })

    it('shows loading state while submitting', async () => {
      let resolve!: (v: unknown) => void
      vi.mocked(api.post).mockReturnValueOnce(new Promise((r) => { resolve = r }))
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() =>
        expect(screen.getByRole('button', { name: /creando estudio/i })).toBeDisabled(),
      )
      expect(screen.getByText(/creando estudio/i)).toBeInTheDocument()

      resolve({ data: mockAuthResponse })
      await waitFor(() => expect(mockNavigate).toHaveBeenCalled())
    })
  })

  describe('API error handling', () => {
    it('shows email conflict error on 409 with email message', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 409, data: { message: 'A user with this email already exists' } },
      })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => {
        expect(screen.getByText(/ya existe una cuenta con ese email/i)).toBeInTheDocument()
      })
    })

    it('shows slug conflict error on 409 with slug message', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 409, data: { message: 'Studio slug already in use' } },
      })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => {
        expect(screen.getByText(/ese nombre de estudio ya está en uso/i)).toBeInTheDocument()
      })
    })

    it('shows rate limit error on 429', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 429, data: { message: 'Too many requests' } },
      })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => {
        expect(screen.getByText(/demasiados intentos/i)).toBeInTheDocument()
      })
    })

    it('shows generic error on 500', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 500, data: {} },
      })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => {
        expect(screen.getByText(/algo no salió bien/i)).toBeInTheDocument()
      })
    })

    it('does not navigate on API error', async () => {
      vi.mocked(api.post).mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 500, data: {} },
      })
      renderWithProviders(<RegisterForm />)
      await fillForm()

      await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

      await waitFor(() => {
        expect(screen.getByText(/algo no salió bien/i)).toBeInTheDocument()
      })
      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })
})
