// configuracion-page.test.tsx — Tests para la página de configuración

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { ConfiguracionPage } from './configuracion-page'
import * as useAuthModule from '@/features/auth/hooks/use-auth'
import type { AuthUser } from '@/types/auth'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const MOCK_USER: AuthUser = {
  id: 'user-1',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'studio-1',
  role: 'founder',
}

vi.mock('@/features/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}))

// Mock simple que funciona con el render
vi.mock('@/features/studio/hooks/use-studio-availability', () => ({
  useStudioAvailability: () => ({
    data: null,
    isLoading: false,
    isError: false,
    isSuccess: true,
  }),
}))

vi.mock('@/features/studio/hooks/use-upsert-availability', () => ({
  useUpsertAvailability: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}))

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mockUseAuth(user: AuthUser | null = MOCK_USER) {
  vi.mocked(useAuthModule.useAuth).mockReturnValue({
    isChecking: false,
    isAuthenticated: true,
    user,
  })
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('ConfiguracionPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth()
  })

  // TC-1: Muestra formulario cuando carga
  it('renderiza el formulario cuando hay disponibilidad', () => {
    renderWithProviders(<ConfiguracionPage />)

    expect(screen.getByText('Disponibilidad del estudio')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar disponibilidad' })).toBeInTheDocument()
  })

  // TC-2: Muestra todos los días de la semana
  it('renderiza todos los días de la semana', () => {
    renderWithProviders(<ConfiguracionPage />)

    expect(screen.getByText('Lunes')).toBeInTheDocument()
    expect(screen.getByText('Martes')).toBeInTheDocument()
    expect(screen.getByText('Miércoles')).toBeInTheDocument()
    expect(screen.getByText('Jueves')).toBeInTheDocument()
    expect(screen.getByText('Viernes')).toBeInTheDocument()
    expect(screen.getByText('Sábado')).toBeInTheDocument()
    expect(screen.getByText('Domingo')).toBeInTheDocument()
  })

  // TC-3: Muestra el select de duración
  it('renderiza el select de duración de turno', () => {
    renderWithProviders(<ConfiguracionPage />)

    expect(screen.getByText('Duración de cada turno:')).toBeInTheDocument()
  })

  // TC-4: Muestra el mensaje informativo
  it('renderiza el mensaje informativo (CA-8)', () => {
    renderWithProviders(<ConfiguracionPage />)

    expect(
      screen.getByText('Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican.'),
    ).toBeInTheDocument()
  })
})
