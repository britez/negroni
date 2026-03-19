import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { CreateClientPage } from './create-client-page'
import type { AuthUser } from '@/types/auth'

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

vi.mock('@/features/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('@/features/clients/hooks/use-create-client', () => ({
  useCreateClient: vi.fn(),
}))

import * as useAuthModule from '@/features/auth/hooks/use-auth'
import * as useCreateClientModule from '@/features/clients/hooks/use-create-client'

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MOCK_USER: AuthUser = {
  id: 'user-1',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'studio-1',
  role: 'founder',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mockUseAuth(user: AuthUser | null = MOCK_USER) {
  vi.mocked(useAuthModule.useAuth).mockReturnValue({
    isChecking: false,
    user,
    login: vi.fn(),
    loginPending: false,
    loginError: null,
    logout: vi.fn(),
    logoutPending: false,
  })
}

function mockUseCreateClient() {
  vi.mocked(useCreateClientModule.useCreateClient).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    error: null,
  })
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CreateClientPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth()
    mockUseCreateClient()
  })

  it('renders the "Volver" back link pointing to /clientes', () => {
    renderWithProviders(<CreateClientPage />)

    const link = screen.getByRole('link', { name: /Volver/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/clientes')
  })

  it('renders the ClientForm', () => {
    renderWithProviders(<CreateClientPage />)

    expect(
      screen.getByRole('form', { name: 'Formulario de cliente' }),
    ).toBeInTheDocument()
  })

  it('renders the fullName field', () => {
    renderWithProviders(<CreateClientPage />)

    expect(screen.getByLabelText('Nombre del cliente')).toBeInTheDocument()
  })

  it('renders the email field', () => {
    renderWithProviders(<CreateClientPage />)

    expect(screen.getByLabelText('Email (opcional)')).toBeInTheDocument()
  })

  it('renders the phone field', () => {
    renderWithProviders(<CreateClientPage />)

    expect(screen.getByLabelText('Teléfono (opcional)')).toBeInTheDocument()
  })

  it('renders the medicalNotes field', () => {
    renderWithProviders(<CreateClientPage />)

    expect(screen.getByLabelText('Notas de salud relevantes')).toBeInTheDocument()
  })

  it('does not render any modal dialog', () => {
    renderWithProviders(<CreateClientPage />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders the page title', () => {
    renderWithProviders(<CreateClientPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Registrar cliente' }),
    ).toBeInTheDocument()
  })

  it('renders the page description', () => {
    renderWithProviders(<CreateClientPage />)

    expect(
      screen.getByText(/Sumá un nuevo cliente al estudio/),
    ).toBeInTheDocument()
  })

  it('has a sticky header element', () => {
    const { container } = renderWithProviders(<CreateClientPage />)

    const header = container.querySelector('header')
    expect(header).toBeInTheDocument()
    expect(header?.className).toContain('sticky')
  })

  it('has a scrollable main content area', () => {
    const { container } = renderWithProviders(<CreateClientPage />)

    const main = container.querySelector('main')
    expect(main).toBeInTheDocument()
    expect(main?.className).toContain('overflow-y-auto')
  })
})
