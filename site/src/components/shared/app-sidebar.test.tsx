import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppSidebar, type AppSidebarProps } from './app-sidebar'
import { useAuthStore } from '@/store/use-auth-store'
import type { AuthUser } from '@/types/auth'

// ─── Mock useAuth ─────────────────────────────────────────────────────────────

const mockLogout = vi.hoisted(() => vi.fn())

vi.mock('@/features/auth/hooks/use-auth', () => ({
  useAuth: () => ({
    isChecking: false,
    user: mockUser,
    login: vi.fn(),
    loginPending: false,
    loginError: null,
    logout: mockLogout,
    logoutPending: false,
  }),
}))

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockUser: AuthUser = {
  id: 'uid',
  email: 'founder@estudio.com',
  fullName: 'Ana Torres',
  studioId: 'sid',
  role: 'founder',
}

function renderSidebar(props: Partial<AppSidebarProps> = {}, initialPath = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppSidebar {...props} />
    </MemoryRouter>,
  )
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AppSidebar', () => {
  beforeEach(() => {
    mockLogout.mockReset()
    useAuthStore.getState().clearAuth()
    useAuthStore.getState().setAuth('tok', 'ref', mockUser)
  })

  // ── Navigation items ───────────────────────────────────────────────────────

  describe('navigation items', () => {
    it('renders all 8 navigation item labels', () => {
      renderSidebar()
      const labels = [
        'Inicio', 'Agenda', 'Clientes', 'Artistas',
        'Facturación', 'Portfolio', 'Inventario', 'Reportes',
      ]
      labels.forEach((label) => expect(screen.getByText(label)).toBeInTheDocument())
    })

    it('renders the "Gestión" group label', () => {
      renderSidebar()
      expect(screen.getByText('Gestión')).toBeInTheDocument()
    })

    it('does not render a visible label for the first group', () => {
      renderSidebar()
      expect(screen.queryByText(/operaciones/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/principal/i)).not.toBeInTheDocument()
    })

    it('renders "Inicio" as a NavLink (available item)', () => {
      renderSidebar()
      expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
    })

    it('marks unavailable items with aria-disabled', () => {
      renderSidebar()
      const agendaWrapper = screen.getByText('Agenda').closest('[aria-disabled="true"]')
      expect(agendaWrapper).toBeInTheDocument()
    })

    it('unavailable items are not rendered as links', () => {
      renderSidebar()
      // Only "Inicio" + "Negroni" logo are links in desktop sidebar
      const links = screen.getAllByRole('link')
      const hrefs = links.map((l) => l.getAttribute('href'))
      expect(hrefs).not.toContain('/dashboard/agenda')
      expect(hrefs).not.toContain('/dashboard/clientes')
    })

    it('renders "Próximamente" badge text for all unavailable items', () => {
      renderSidebar()
      // 6 unavailable items (Clientes is now available), each has a hidden badge span in the DOM
      expect(screen.getAllByText('Próximamente')).toHaveLength(6)
    })
  })

  // ── User info section ──────────────────────────────────────────────────────

  describe('user info section', () => {
    it('shows the user full name', () => {
      renderSidebar()
      expect(screen.getByText('Ana Torres')).toBeInTheDocument()
    })

    it('shows the "Mi Estudio" placeholder', () => {
      renderSidebar()
      expect(screen.getByText('Mi Estudio')).toBeInTheDocument()
    })

    it('renders a logout button', () => {
      renderSidebar()
      expect(screen.getByRole('button', { name: /cerrar sesión/i })).toBeInTheDocument()
    })

    it('calls logout when the logout button is clicked', () => {
      renderSidebar()
      fireEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }))
      expect(mockLogout).toHaveBeenCalledTimes(1)
    })

    it('renders UserAvatar with user initials', () => {
      renderSidebar()
      expect(screen.getByText('AT')).toBeInTheDocument()
    })
  })

  // ── Desktop aside ──────────────────────────────────────────────────────────

  describe('desktop aside', () => {
    it('renders the aside landmark with its label', () => {
      renderSidebar()
      expect(screen.getByRole('complementary', { name: 'Barra lateral' })).toBeInTheDocument()
    })

    it('contains the Negroni logo link pointing to /dashboard', () => {
      renderSidebar()
      const logo = screen.getByRole('link', { name: 'Negroni' })
      expect(logo).toBeInTheDocument()
      expect(logo.getAttribute('href')).toBe('/dashboard')
    })

    it('renders the main nav landmark', () => {
      renderSidebar()
      expect(screen.getByRole('navigation', { name: 'Menú principal' })).toBeInTheDocument()
    })
  })

  // ── Mobile drawer ──────────────────────────────────────────────────────────

  describe('mobile drawer', () => {
    it('does not render the dialog when drawerOpen is false', () => {
      renderSidebar({ drawerOpen: false })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('renders the dialog when drawerOpen is true', () => {
      renderSidebar({ drawerOpen: true })
      expect(screen.getByRole('dialog', { name: 'Menú de navegación' })).toBeInTheDocument()
    })

    it('calls onDrawerClose when the overlay is clicked', () => {
      const onDrawerClose = vi.fn()
      renderSidebar({ drawerOpen: true, onDrawerClose })
      fireEvent.click(screen.getByTestId('drawer-overlay'))
      expect(onDrawerClose).toHaveBeenCalledTimes(1)
    })

    it('renders nav items in the drawer too', () => {
      renderSidebar({ drawerOpen: true })
      // Both desktop + drawer are in DOM — Inicio appears at least twice
      expect(screen.getAllByText('Inicio').length).toBeGreaterThanOrEqual(2)
    })

    it('calls logout and onDrawerClose when logout is clicked inside the drawer', () => {
      const onDrawerClose = vi.fn()
      renderSidebar({ drawerOpen: true, onDrawerClose })
      // Second logout button belongs to the drawer SidebarContent
      const logoutButtons = screen.getAllByRole('button', { name: /cerrar sesión/i })
      fireEvent.click(logoutButtons[logoutButtons.length - 1])
      expect(mockLogout).toHaveBeenCalledTimes(1)
      expect(onDrawerClose).toHaveBeenCalledTimes(1)
    })

    it('dialog has aria-modal="true"', () => {
      renderSidebar({ drawerOpen: true })
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    })
  })

  // ── Collapsed mode ─────────────────────────────────────────────────────────

  describe('collapsed mode', () => {
    it('aside has data-collapsed="true" when collapsed', () => {
      renderSidebar({ collapsed: true })
      expect(screen.getByRole('complementary', { name: 'Barra lateral' })).toHaveAttribute(
        'data-collapsed',
        'true',
      )
    })

    it('aside has data-collapsed="false" when expanded', () => {
      renderSidebar({ collapsed: false })
      expect(screen.getByRole('complementary', { name: 'Barra lateral' })).toHaveAttribute(
        'data-collapsed',
        'false',
      )
    })

    it('hides nav item labels when collapsed', () => {
      renderSidebar({ collapsed: true })
      // Labels should not be visible as direct text nodes (they move to tooltips)
      expect(screen.queryByText('Gestión')).not.toBeInTheDocument()
    })

    it('hides the Negroni logo when collapsed', () => {
      renderSidebar({ collapsed: true })
      expect(screen.queryByRole('link', { name: 'Negroni' })).not.toBeInTheDocument()
    })

    it('shows the Negroni logo when expanded', () => {
      renderSidebar({ collapsed: false })
      expect(screen.getByRole('link', { name: 'Negroni' })).toBeInTheDocument()
    })

    it('renders the collapse toggle button when onToggleCollapse is provided', () => {
      renderSidebar({ onToggleCollapse: vi.fn() })
      expect(screen.getByRole('button', { name: /colapsar sidebar/i })).toBeInTheDocument()
    })

    it('toggle button label is "Expandir sidebar" when collapsed', () => {
      renderSidebar({ collapsed: true, onToggleCollapse: vi.fn() })
      expect(screen.getByRole('button', { name: /expandir sidebar/i })).toBeInTheDocument()
    })

    it('calls onToggleCollapse when the toggle button is clicked', () => {
      const onToggleCollapse = vi.fn()
      renderSidebar({ onToggleCollapse })
      fireEvent.click(screen.getByRole('button', { name: /colapsar sidebar/i }))
      expect(onToggleCollapse).toHaveBeenCalledTimes(1)
    })

    it('renders UserAvatar when collapsed', () => {
      renderSidebar({ collapsed: true })
      // Avatar still present in collapsed mode
      expect(screen.getByText('AT')).toBeInTheDocument()
    })

    it('renders logout button (icon-only) when collapsed', () => {
      renderSidebar({ collapsed: true })
      expect(screen.getByRole('button', { name: /cerrar sesión/i })).toBeInTheDocument()
    })

    it('calls logout when icon-only logout button is clicked in collapsed mode', () => {
      renderSidebar({ collapsed: true })
      fireEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }))
      expect(mockLogout).toHaveBeenCalledTimes(1)
    })

    it('renders tooltip text for nav items when collapsed', () => {
      renderSidebar({ collapsed: true })
      // Tooltips are in the DOM (CSS-hidden, but present for a11y)
      expect(screen.getByRole('tooltip', { name: 'Inicio' })).toBeInTheDocument()
    })
  })
})
