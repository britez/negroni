import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AppLayout, layoutReducer, initialLayoutState } from './app-layout'
import { useAuthStore } from '@/store/use-auth-store'
import type { AuthUser } from '@/types/auth'

// ─── Mock useAuth (called inside AppHeader and AppSidebar) ────────────────────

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

function renderLayout(initialPath = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<div>Contenido del Dashboard</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AppLayout', () => {
  beforeEach(() => {
    mockLogout.mockReset()
    useAuthStore.getState().clearAuth()
    useAuthStore.getState().setAuth('tok', 'ref', mockUser)
  })

  // ── Structure ──────────────────────────────────────────────────────────────

  describe('structure', () => {
    it('renders the outlet content inside main', () => {
      renderLayout()
      expect(screen.getByText('Contenido del Dashboard')).toBeInTheDocument()
    })

    it('renders the <main> content area', () => {
      renderLayout()
      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('main contains the outlet content', () => {
      renderLayout()
      const main = screen.getByRole('main')
      expect(main).toHaveTextContent('Contenido del Dashboard')
    })

    it('renders the header (banner landmark)', () => {
      renderLayout()
      expect(screen.getByRole('banner')).toBeInTheDocument()
    })

    it('renders the desktop sidebar', () => {
      renderLayout()
      expect(screen.getByRole('complementary', { name: 'Barra lateral' })).toBeInTheDocument()
    })

    it('renders the nav inside the sidebar', () => {
      renderLayout()
      expect(screen.getByRole('navigation', { name: 'Menú principal' })).toBeInTheDocument()
    })
  })

  // ── Mobile drawer ──────────────────────────────────────────────────────────

  describe('mobile drawer', () => {
    it('drawer is initially closed', () => {
      renderLayout()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('opens the drawer when the hamburger button is clicked', () => {
      renderLayout()
      fireEvent.click(screen.getByRole('button', { name: /abrir menú/i }))
      expect(screen.getByRole('dialog', { name: 'Menú de navegación' })).toBeInTheDocument()
    })

    it('closes the drawer when the overlay is clicked', () => {
      renderLayout()
      fireEvent.click(screen.getByRole('button', { name: /abrir menú/i }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()

      fireEvent.click(screen.getByTestId('drawer-overlay'))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('drawer contains the nav items when open', () => {
      renderLayout()
      fireEvent.click(screen.getByRole('button', { name: /abrir menú/i }))
      // Inicio appears in both desktop + drawer
      expect(screen.getAllByText('Inicio').length).toBeGreaterThanOrEqual(2)
    })
  })

  // ── Logout integration ─────────────────────────────────────────────────────

  describe('logout', () => {
    it('calls logout when sidebar logout button is clicked', () => {
      renderLayout()
      fireEvent.click(screen.getAllByRole('button', { name: /cerrar sesión/i })[0])
      expect(mockLogout).toHaveBeenCalledTimes(1)
    })

    it('calls logout when header dropdown logout is clicked', () => {
      renderLayout()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      fireEvent.click(screen.getByRole('menuitem', { name: /cerrar sesión/i }))
      expect(mockLogout).toHaveBeenCalledTimes(1)
    })
  })
})

// ─── layoutReducer unit tests ─────────────────────────────────────────────────

describe('layoutReducer', () => {
  it('initial state has drawerOpen=false and collapsed=false', () => {
    expect(initialLayoutState).toEqual({ drawerOpen: false, collapsed: false })
  })

  it('OPEN_DRAWER sets drawerOpen to true', () => {
    const next = layoutReducer(initialLayoutState, { type: 'OPEN_DRAWER' })
    expect(next.drawerOpen).toBe(true)
  })

  it('CLOSE_DRAWER sets drawerOpen to false', () => {
    const state = { drawerOpen: true, collapsed: false }
    const next = layoutReducer(state, { type: 'CLOSE_DRAWER' })
    expect(next.drawerOpen).toBe(false)
  })

  it('TOGGLE_COLLAPSE flips collapsed from false to true', () => {
    const next = layoutReducer(initialLayoutState, { type: 'TOGGLE_COLLAPSE' })
    expect(next.collapsed).toBe(true)
  })

  it('TOGGLE_COLLAPSE flips collapsed from true to false', () => {
    const state = { drawerOpen: false, collapsed: true }
    const next = layoutReducer(state, { type: 'TOGGLE_COLLAPSE' })
    expect(next.collapsed).toBe(false)
  })

  it('OPEN_DRAWER does not change collapsed', () => {
    const state = { drawerOpen: false, collapsed: true }
    const next = layoutReducer(state, { type: 'OPEN_DRAWER' })
    expect(next.collapsed).toBe(true)
  })

  it('CLOSE_DRAWER does not change collapsed', () => {
    const state = { drawerOpen: true, collapsed: true }
    const next = layoutReducer(state, { type: 'CLOSE_DRAWER' })
    expect(next.collapsed).toBe(true)
  })

  it('TOGGLE_COLLAPSE does not change drawerOpen', () => {
    const state = { drawerOpen: true, collapsed: false }
    const next = layoutReducer(state, { type: 'TOGGLE_COLLAPSE' })
    expect(next.drawerOpen).toBe(true)
  })

  it('reducer is a pure function — does not mutate input', () => {
    const state = { drawerOpen: false, collapsed: false }
    const frozen = Object.freeze(state)
    expect(() => layoutReducer(frozen, { type: 'OPEN_DRAWER' })).not.toThrow()
  })
})
