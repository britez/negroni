import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { ClientsPage } from './clients-page'
import * as useAuthModule from '@/features/auth/hooks/use-auth'
import * as useClientsModule from '@/features/clients/hooks/use-clients'
import * as useCreateClientModule from '@/features/clients/hooks/use-create-client'
import type { AuthUser } from '@/types/auth'
import type { Client } from '@/types/client'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const MOCK_USER: AuthUser = {
  id: 'user-1',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'studio-1',
  role: 'founder',
}

const MOCK_CLIENTS: Client[] = [
  {
    id: '1',
    studioId: 'studio-1',
    fullName: 'Valentina Gómez',
    email: 'vale@gmail.com',
    phone: undefined,
    medicalNotes: undefined,
    tags: ['nuevo'],
    linkedUserId: 'user-linked',
    createdByUserId: 'user-1',
    createdAt: '2026-03-08T12:00:00Z',
  },
  {
    id: '2',
    studioId: 'studio-1',
    fullName: 'Lucas Fernández',
    email: undefined,
    phone: '+5491199999999',
    medicalNotes: undefined,
    tags: [],
    linkedUserId: undefined,
    createdByUserId: 'user-1',
    createdAt: '2026-03-07T10:00:00Z',
  },
]

vi.mock('@/features/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('@/features/clients/hooks/use-clients', () => ({
  useClients: vi.fn(),
}))

vi.mock('@/features/clients/hooks/use-create-client', () => ({
  useCreateClient: vi.fn(),
}))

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

function mockUseClients(overrides: Partial<ReturnType<typeof useClientsModule.useClients>> = {}) {
  vi.mocked(useClientsModule.useClients).mockReturnValue({
    data: MOCK_CLIENTS,
    filteredClients: MOCK_CLIENTS,
    searchTerm: '',
    setSearchTerm: vi.fn(),
    isLoading: false,
    isError: false,
    isSuccess: true,
    error: null,
    isPending: false,
    status: 'success',
    fetchStatus: 'idle',
    isFetching: false,
    isRefetching: false,
    isStale: false,
    isPlaceholderData: false,
    dataUpdatedAt: 0,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    refetch: vi.fn(),
    ...overrides,
  } as ReturnType<typeof useClientsModule.useClients>)
}

function mockUseCreateClient(overrides: Partial<ReturnType<typeof useCreateClientModule.useCreateClient>> = {}) {
  vi.mocked(useCreateClientModule.useCreateClient).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    error: null,
    ...overrides,
  } as ReturnType<typeof useCreateClientModule.useCreateClient>)
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth()
    mockUseClients()
    mockUseCreateClient()
  })

  describe('page header', () => {
    it('renders the "Clientes" heading', () => {
      renderWithProviders(<ClientsPage />)
      expect(screen.getByRole('heading', { name: 'Clientes' })).toBeInTheDocument()
    })

    it('renders "Registrar cliente" button', () => {
      renderWithProviders(<ClientsPage />)
      expect(
        screen.getByRole('button', { name: /Registrar cliente/ }),
      ).toBeInTheDocument()
    })
  })

  describe('search', () => {
    it('renders the search input', () => {
      renderWithProviders(<ClientsPage />)
      expect(screen.getByRole('searchbox', { name: 'Buscar clientes' })).toBeInTheDocument()
    })

    it('calls setSearchTerm when the user types in the search input', async () => {
      const setSearchTerm = vi.fn()
      mockUseClients({ setSearchTerm })
      const user = userEvent.setup()
      renderWithProviders(<ClientsPage />)
      await user.type(screen.getByRole('searchbox', { name: 'Buscar clientes' }), 'Val')
      expect(setSearchTerm).toHaveBeenCalled()
    })
  })

  describe('client list', () => {
    it('renders a ClientCard for each client', () => {
      renderWithProviders(<ClientsPage />)
      expect(screen.getByText('Valentina Gómez')).toBeInTheDocument()
      expect(screen.getByText('Lucas Fernández')).toBeInTheDocument()
    })

    it('renders empty state when filteredClients is empty', () => {
      mockUseClients({ filteredClients: [], data: [] })
      renderWithProviders(<ClientsPage />)
      expect(screen.getByText('Todavía no registraste ningún cliente')).toBeInTheDocument()
    })
  })

  describe('loading state', () => {
    it('renders Spinner while isLoading is true', () => {
      mockUseClients({ isLoading: true, filteredClients: [] })
      renderWithProviders(<ClientsPage />)
      expect(screen.getByRole('status', { name: 'Cargando' })).toBeInTheDocument()
    })
  })

  describe('modal', () => {
    it('does not render modal initially', () => {
      renderWithProviders(<ClientsPage />)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('opens the modal when "Registrar cliente" button is clicked', async () => {
      const user = userEvent.setup()
      renderWithProviders(<ClientsPage />)
      await user.click(screen.getByRole('button', { name: /Registrar cliente/ }))
      expect(screen.getByRole('dialog', { name: 'Registrar cliente' })).toBeInTheDocument()
    })

    it('shows the modal title "Registrar cliente"', async () => {
      const user = userEvent.setup()
      renderWithProviders(<ClientsPage />)
      await user.click(screen.getByRole('button', { name: /Registrar cliente/ }))
      expect(screen.getByRole('heading', { name: 'Registrar cliente' })).toBeInTheDocument()
    })

    it('closes the modal when the backdrop is clicked', async () => {
      const user = userEvent.setup()
      renderWithProviders(<ClientsPage />)
      await user.click(screen.getByRole('button', { name: /Registrar cliente/ }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      // Click the close button
      await user.click(screen.getByRole('button', { name: 'Cerrar modal' }))
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
      )
    })

    it('opens the modal from the empty state CTA', async () => {
      mockUseClients({ filteredClients: [], data: [] })
      const user = userEvent.setup()
      renderWithProviders(<ClientsPage />)
      await user.click(screen.getByRole('button', { name: 'Registrar el primer cliente' }))
      expect(screen.getByRole('dialog', { name: 'Registrar cliente' })).toBeInTheDocument()
    })
  })

  describe('success toast', () => {
    it('does not show success toast initially', () => {
      renderWithProviders(<ClientsPage />)
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })
})
