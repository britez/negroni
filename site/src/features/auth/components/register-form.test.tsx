import { describe, it, expect } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { RegisterForm } from './register-form'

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
  it('renders all fields', () => {
    renderWithProviders(<RegisterForm />)

    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^contraseña/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/nombre del estudio/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/acepto los términos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /crear mi estudio/i })).toBeInTheDocument()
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

  it('shows success state after submission', async () => {
    renderWithProviders(<RegisterForm />)
    await fillForm()

    await userEvent.click(screen.getByRole('button', { name: /crear mi estudio/i }))

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument()
      expect(screen.getByText(/ya estás en la lista/i)).toBeInTheDocument()
    })
  })
})
