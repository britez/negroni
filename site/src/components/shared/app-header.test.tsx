import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppHeader, type AppHeaderProps } from './app-header'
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

function renderHeader(props: Partial<AppHeaderProps> = {}) {
  return render(
    <MemoryRouter>
      <AppHeader onMenuOpen={vi.fn()} {...props} />
    </MemoryRouter>,
  )
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AppHeader', () => {
  beforeEach(() => {
    mockLogout.mockReset()
    useAuthStore.getState().clearAuth()
    useAuthStore.getState().setAuth('tok', 'ref', mockUser)
  })

  // ── Hamburger ──────────────────────────────────────────────────────────────

  describe('hamburger button', () => {
    it('renders the hamburger button', () => {
      renderHeader()
      expect(screen.getByRole('button', { name: /abrir menú/i })).toBeInTheDocument()
    })

    it('calls onMenuOpen when the hamburger is clicked', () => {
      const onMenuOpen = vi.fn()
      renderHeader({ onMenuOpen })
      fireEvent.click(screen.getByRole('button', { name: /abrir menú/i }))
      expect(onMenuOpen).toHaveBeenCalledTimes(1)
    })
  })

  // ── User avatar ────────────────────────────────────────────────────────────

  describe('user avatar', () => {
    it('renders the avatar button', () => {
      renderHeader()
      expect(screen.getByRole('button', { name: /menú de usuario/i })).toBeInTheDocument()
    })

    it('shows the user initials inside the avatar', () => {
      renderHeader()
      expect(screen.getByText('AT')).toBeInTheDocument()
    })

    it('avatar button has aria-haspopup="menu"', () => {
      renderHeader()
      expect(screen.getByRole('button', { name: /menú de usuario/i })).toHaveAttribute(
        'aria-haspopup',
        'menu',
      )
    })

    it('avatar button starts with aria-expanded="false"', () => {
      renderHeader()
      expect(screen.getByRole('button', { name: /menú de usuario/i })).toHaveAttribute(
        'aria-expanded',
        'false',
      )
    })

    it('avatar button has aria-expanded="true" when dropdown is open', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      expect(screen.getByRole('button', { name: /menú de usuario/i })).toHaveAttribute(
        'aria-expanded',
        'true',
      )
    })
  })

  // ── Dropdown menu ──────────────────────────────────────────────────────────

  describe('dropdown menu', () => {
    it('dropdown is not visible initially', () => {
      renderHeader()
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })

    it('opens dropdown when avatar button is clicked', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      expect(screen.getByRole('menu')).toBeInTheDocument()
    })

    it('dropdown contains "Mi perfil"', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      expect(screen.getByText('Mi perfil')).toBeInTheDocument()
    })

    it('dropdown contains "Configuración del estudio"', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      expect(screen.getByText('Configuración del estudio')).toBeInTheDocument()
    })

    it('dropdown contains "Cerrar sesión" menuitem', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      expect(screen.getByRole('menuitem', { name: /cerrar sesión/i })).toBeInTheDocument()
    })

    it('closes dropdown when avatar button is clicked again (toggle)', () => {
      renderHeader()
      const avatarBtn = screen.getByRole('button', { name: /menú de usuario/i })
      fireEvent.click(avatarBtn)
      fireEvent.click(avatarBtn)
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })

    it('calls logout when "Cerrar sesión" is clicked', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      fireEvent.click(screen.getByRole('menuitem', { name: /cerrar sesión/i }))
      expect(mockLogout).toHaveBeenCalledTimes(1)
    })

    it('closes dropdown after "Cerrar sesión" is clicked', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      fireEvent.click(screen.getByRole('menuitem', { name: /cerrar sesión/i }))
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })

    it('"Mi perfil" link points to /dashboard/perfil', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      const perfil = screen.getByRole('menuitem', { name: /mi perfil/i })
      expect(perfil.getAttribute('href')).toBe('/dashboard/perfil')
    })

    it('"Configuración del estudio" link points to /dashboard/configuracion', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      const config = screen.getByRole('menuitem', { name: /configuración del estudio/i })
      expect(config.getAttribute('href')).toBe('/dashboard/configuracion')
    })

    it('closes dropdown when "Mi perfil" is clicked', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      fireEvent.click(screen.getByRole('menuitem', { name: /mi perfil/i }))
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
  })

  // ── Studio name ────────────────────────────────────────────────────────────

  describe('studio name', () => {
    it('shows "Mi Estudio" placeholder', () => {
      renderHeader()
      expect(screen.getByText('Mi Estudio')).toBeInTheDocument()
    })
  })

  // ── Outside click ──────────────────────────────────────────────────────────

  describe('outside click', () => {
    it('closes the dropdown when clicking outside the header', () => {
      renderHeader()
      fireEvent.click(screen.getByRole('button', { name: /menú de usuario/i }))
      expect(screen.getByRole('menu')).toBeInTheDocument()

      // Simulate mousedown outside the dropdown container
      fireEvent.mouseDown(document.body)
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
  })
})
