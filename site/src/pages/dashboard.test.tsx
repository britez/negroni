import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { DashboardPage } from './dashboard'
import * as useAuthModule from '@/features/auth/hooks/use-auth'
import type { AuthUser } from '@/types/auth'

// ─── Mock useAuth ─────────────────────────────────────────────────────────────

const mockUser: AuthUser = {
  id: 'uid',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'sid',
  role: 'founder',
  createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago → new user
}

vi.mock('@/features/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(() => ({
    isChecking: false,
    user: mockUser,
    login: vi.fn(),
    loginPending: false,
    loginError: null,
    logout: vi.fn(),
    logoutPending: false,
  })),
}))

function renderDashboard() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  )
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('greeting section', () => {
    it('renders the greeting header element', () => {
      renderDashboard()
      expect(document.querySelector('header')).toBeInTheDocument()
    })

    it('renders an h1 with the greeting', () => {
      renderDashboard()
      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading.textContent).toMatch(/Ana/)
    })

    it('renders a time-based greeting prefix', () => {
      renderDashboard()
      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading.textContent).toMatch(/Buenos|Buenas/)
    })

    it('renders a date subtitle', () => {
      renderDashboard()
      // formatTodayLong returns Spanish locale string — just check it's present
      const header = document.querySelector('header')
      expect(header).toBeInTheDocument()
      const subtitle = header?.querySelector('p')
      expect(subtitle?.textContent?.length).toBeGreaterThan(0)
    })
  })

  describe('welcome banner', () => {
    it('shows the welcome banner for a new user (createdAt < 24h)', () => {
      renderDashboard()
      // WelcomeBanner renders role="banner" — but <header> also takes that role
      // Check for the title text instead
      expect(screen.getByText('¡Tu estudio está listo! 🍸')).toBeInTheDocument()
    })
  })

  describe('KPI section', () => {
    it('renders the KPI grid accessible region', () => {
      renderDashboard()
      expect(screen.getByRole('region', { name: 'Métricas del día' })).toBeInTheDocument()
    })

    it('renders KPI values from mock data', () => {
      renderDashboard()
      expect(screen.getByText('$45.000')).toBeInTheDocument()
      expect(screen.getByText('6 turnos')).toBeInTheDocument()
    })
  })

  describe('appointments section', () => {
    it('renders the "Turnos de hoy" section', () => {
      renderDashboard()
      expect(screen.getByRole('region', { name: 'Turnos de hoy' })).toBeInTheDocument()
    })

    it('renders mock appointment client names', () => {
      renderDashboard()
      // Client names appear in both desktop table and mobile cards
      expect(screen.getAllByText('Lucas Fernández').length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('quick actions section', () => {
    it('renders the "Acciones rápidas" section', () => {
      renderDashboard()
      expect(screen.getByRole('region', { name: 'Acciones rápidas' })).toBeInTheDocument()
    })
  })

  describe('recent clients section', () => {
    it('renders the "Clientes recientes" section', () => {
      renderDashboard()
      expect(screen.getByRole('region', { name: 'Clientes recientes' })).toBeInTheDocument()
    })
  })

  describe('when no user is available', () => {
    it('renders a fallback greeting without crashing', () => {
      vi.spyOn(useAuthModule, 'useAuth').mockReturnValueOnce({
        isChecking: false,
        user: null,
        login: vi.fn(),
        loginPending: false,
        loginError: null,
        logout: vi.fn(),
        logoutPending: false,
      })

      renderDashboard()
      const heading = screen.getByRole('heading', { level: 1 })
      // getGreeting('Founder') → some time-based greeting
      expect(heading.textContent).toContain('Founder')
    })
  })
})
