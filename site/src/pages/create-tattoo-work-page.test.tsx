import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { CreateTattooWorkPage } from './create-tattoo-work-page'
import type { AuthUser } from '@/types/auth'

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useParams: () => ({ id: 'client-uuid-1' }),
    useNavigate: () => vi.fn(),
  }
})

vi.mock('@/features/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('@/features/clients/hooks/use-create-tattoo-work', () => ({
  useCreateTattooWork: vi.fn(),
}))

import * as useAuthModule from '@/features/auth/hooks/use-auth'
import * as useCreateTattooWorkModule from '@/features/clients/hooks/use-create-tattoo-work'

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

function mockUseCreateTattooWork() {
  vi.mocked(useCreateTattooWorkModule.useCreateTattooWork).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    error: null,
  })
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CreateTattooWorkPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth()
    mockUseCreateTattooWork()
  })

  it('renders the "Volver" back link pointing to client detail', () => {
    renderWithProviders(<CreateTattooWorkPage />)

    const link = screen.getByRole('link', { name: /Volver/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/clientes/client-uuid-1')
  })

  it('renders the TattooWorkForm', () => {
    renderWithProviders(<CreateTattooWorkPage />)

    expect(
      screen.getByRole('form', { name: 'Formulario de trabajo' }),
    ).toBeInTheDocument()
  })

  it('renders the description field', () => {
    renderWithProviders(<CreateTattooWorkPage />)

    expect(screen.getByLabelText('¿Qué quiere tatuar?')).toBeInTheDocument()
  })

  it('shows artist selector for founder role', () => {
    renderWithProviders(<CreateTattooWorkPage />)

    expect(screen.getByLabelText('Artista asignado (opcional)')).toBeInTheDocument()
  })

  it('does not show artist selector for artist role', () => {
    mockUseAuth({ ...MOCK_USER, role: 'artist' })
    renderWithProviders(<CreateTattooWorkPage />)

    expect(
      screen.queryByLabelText('Artista asignado (opcional)'),
    ).not.toBeInTheDocument()
  })

  it('does not render any modal dialog', () => {
    renderWithProviders(<CreateTattooWorkPage />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders the page title', () => {
    renderWithProviders(<CreateTattooWorkPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Registrar trabajo' }),
    ).toBeInTheDocument()
  })

  it('renders the page description in the header', () => {
    const { container } = renderWithProviders(<CreateTattooWorkPage />)

    const header = container.querySelector('header')!
    expect(header.textContent).toMatch(/Capturá la idea del cliente antes de que se enfríe/)
  })

  it('has a sticky header element', () => {
    const { container } = renderWithProviders(<CreateTattooWorkPage />)

    const header = container.querySelector('header')
    expect(header).toBeInTheDocument()
    expect(header?.className).toContain('sticky')
  })

  it('has a scrollable main content area', () => {
    const { container } = renderWithProviders(<CreateTattooWorkPage />)

    const main = container.querySelector('main')
    expect(main).toBeInTheDocument()
    expect(main?.className).toContain('overflow-y-auto')
  })
})
