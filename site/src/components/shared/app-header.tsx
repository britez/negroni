import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useAuthStore } from '@/store/use-auth-store'
import { UserAvatar } from './user-avatar'

export interface AppHeaderProps {
  onMenuOpen: () => void
}

export function AppHeader({ onMenuOpen }: AppHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { logout } = useAuth()
  const user = useAuthStore((s) => s.user)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleMouseDown(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleMouseDown)
    }
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [dropdownOpen])

  function handleLogout() {
    logout()
    setDropdownOpen(false)
  }

  return (
    <header className="flex items-center h-14 px-4 border-b border-zinc-800 bg-zinc-950 shrink-0">
      {/* Mobile hamburger */}
      <button
        className="lg:hidden p-2 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors mr-2"
        onClick={onMenuOpen}
        aria-label="Abrir menú"
      >
        <svg
          aria-hidden="true"
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Studio name — TODO: replace with real name from store (US-104+) */}
        <span className="hidden sm:block text-sm text-zinc-400 truncate max-w-[180px]">
          Mi Estudio
        </span>

        {/* Avatar + dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-label="Menú de usuario"
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            className="rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
          >
            <UserAvatar fullName={user?.fullName ?? 'U'} size="sm" />
          </button>

          {dropdownOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-lg bg-zinc-900 border border-zinc-800 shadow-xl py-1 z-50"
            >
              <Link
                to="/dashboard/perfil"
                role="menuitem"
                className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                onClick={() => setDropdownOpen(false)}
              >
                <span aria-hidden="true">👤</span>
                Mi perfil
              </Link>
              <Link
                to="/dashboard/configuracion"
                role="menuitem"
                className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                onClick={() => setDropdownOpen(false)}
              >
                <span aria-hidden="true">⚙️</span>
                Configuración del estudio
              </Link>
              <hr className="my-1 border-zinc-800" />
              <button
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <span aria-hidden="true">🚪</span>
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
