import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { ClientDetailPage } from './client-detail-page'
import type { AuthUser } from '@/types/auth'
import type { Client, TattooWork } from '@/types/client'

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

vi.mock('@/features/clients/hooks/use-client-detail', () => ({
  useClientDetail: vi.fn(),
}))

vi.mock('@/features/clients/hooks/use-tattoo-works', () => ({
  useTattooWorks: vi.fn(),
}))

import * as useAuthModule from '@/features/auth/hooks/use-auth'
import * as useClientDetailModule from '@/features/clients/hooks/use-client-detail'
import * as useTattooWorksModule from '@/features/clients/hooks/use-tattoo-works'

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MOCK_USER: AuthUser = {
  id: 'user-1',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'studio-1',
  role: 'founder',
}

const MOCK_CLIENT: Client = {
  id: 'client-uuid-1',
  studioId: 'studio-1',
  fullName: 'Valentina Gómez',
  email: 'vale@gmail.com',
  phone: '+5491112345678',
  medicalNotes: undefined,
  tags: ['nuevo'],
  linkedUserId: undefined,
  createdByUserId: 'user-1',
  createdAt: '2026-03-08T12:00:00Z',
}

const MOCK_WORKS: TattooWork[] = [
  {
    id: 'work-1',
    studioId: 'studio-1',
    clientId: 'client-uuid-1',
    description: 'Dragon sleeve con dragón japonés',
    status: 'draft',
    createdByUserId: 'user-1',
    createdAt: '2026-03-10T12:00:00Z',
  },
  {
    id: 'work-2',
    studioId: 'studio-1',
    clientId: 'client-uuid-1',
    description: 'Mariposa en el hombro',
    status: 'quoted',
    createdByUserId: 'user-1',
    createdAt: '2026-03-11T12:00:00Z',
  },
]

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

function mockUseClientDetail(client: Client | undefined = MOCK_CLIENT, isLoading = false) {
  vi.mocked(useClientDetailModule.useClientDetail).mockReturnValue({
    client,
    isLoading,
  })
}

function mockUseTattooWorks(works: TattooWork[] = [], isLoading = false) {
  vi.mocked(useTattooWorksModule.useTattooWorks).mockReturnValue({
    data: works,
    isLoading,
    isError: false,
    isSuccess: !isLoading,
    error: null,
    isPending: isLoading,
    status: isLoading ? 'pending' : 'success',
    fetchStatus: isLoading ? 'fetching' : 'idle',
    isFetching: isLoading,
    isRefetching: false,
    isStale: false,
    isPlaceholderData: false,
    dataUpdatedAt: 0,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    refetch: vi.fn(),
  } as ReturnType<typeof useTattooWorksModule.useTattooWorks>)
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth()
  })

  // TC UI-12
  it('shows TattooWorksEmptyState when client has 0 works', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks([])

    renderWithProviders(<ClientDetailPage />)

    expect(
      screen.getByText('Este cliente todavía no tiene trabajos registrados'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: /Trabajo:/i })).not.toBeInTheDocument()
  })

  // TC UI-13
  it('shows 2 TattooWorkCard and no EmptyState when client has 2 works', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks(MOCK_WORKS)

    renderWithProviders(<ClientDetailPage />)

    expect(
      screen.getByText('Dragon sleeve con dragón japonés'),
    ).toBeInTheDocument()
    expect(screen.getByText('Mariposa en el hombro')).toBeInTheDocument()
    expect(
      screen.queryByText('Este cliente todavía no tiene trabajos registrados'),
    ).not.toBeInTheDocument()
  })

  it('renders client header with fullName', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks([])

    renderWithProviders(<ClientDetailPage />)

    expect(screen.getByRole('heading', { name: 'Valentina Gómez' })).toBeInTheDocument()
  })

  it('renders the page description', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks([])

    renderWithProviders(<ClientDetailPage />)

    expect(screen.getByText('Historial de trabajos y datos del cliente.')).toBeInTheDocument()
  })

  it('renders "Volver" link pointing to /clientes', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks([])

    renderWithProviders(<ClientDetailPage />)

    const link = screen.getByRole('link', { name: /Volver a clientes/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/clientes')
  })

  it('renders Spinner when client is loading', () => {
    mockUseClientDetail(undefined, true)
    mockUseTattooWorks([], true)

    renderWithProviders(<ClientDetailPage />)

    expect(screen.getByRole('status', { name: 'Cargando' })).toBeInTheDocument()
  })

  it('renders "Nuevo trabajo" link pointing to the create page', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks([])

    renderWithProviders(<ClientDetailPage />)

    const link = screen.getByRole('link', { name: /Nuevo trabajo/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/clientes/client-uuid-1/trabajos/nuevo')
  })

  it('does not render a modal dialog', () => {
    mockUseClientDetail(MOCK_CLIENT)
    mockUseTattooWorks([])

    renderWithProviders(<ClientDetailPage />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
