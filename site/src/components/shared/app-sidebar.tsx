import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useAuthStore } from '@/store/use-auth-store'
import { UserAvatar } from './user-avatar'
import { NAV_ITEMS, type NavItem } from '@/utils/nav-items'

// ─── Individual nav item ──────────────────────────────────────────────────────

interface NavItemElProps {
  item: NavItem
  onClose?: () => void
}

function NavItemEl({ item, onClose }: NavItemElProps) {
  if (!item.available) {
    return (
      <div
        aria-disabled="true"
        className="group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-400 opacity-40 cursor-default select-none"
      >
        <span aria-hidden="true">{item.icon}</span>
        <span className="flex-1">{item.label}</span>
        <span className="hidden group-hover:inline-flex items-center rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 whitespace-nowrap">
          Próximamente
        </span>
      </div>
    )
  }

  return (
    <NavLink
      to={item.href}
      end={item.href === '/dashboard'}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          isActive
            ? 'bg-amber-500/10 text-amber-400 border-l-2 border-amber-500 font-medium'
            : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
        }`
      }
    >
      <span aria-hidden="true">{item.icon}</span>
      <span>{item.label}</span>
    </NavLink>
  )
}

// ─── Sidebar body (shared between desktop aside and mobile drawer) ─────────────

interface SidebarContentProps {
  onClose?: () => void
}

function SidebarContent({ onClose }: SidebarContentProps) {
  const { logout } = useAuth()
  const user = useAuthStore((s) => s.user)

  const operaciones = NAV_ITEMS.filter((i) => i.group === 'operaciones')
  const gestion = NAV_ITEMS.filter((i) => i.group === 'gestion')

  function handleLogout() {
    logout()
    onClose?.()
  }

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-zinc-800 shrink-0">
        <Link
          to="/dashboard"
          onClick={onClose}
          className="font-display text-xl font-bold text-amber-500 uppercase tracking-wider"
        >
          Negroni
        </Link>
      </div>

      {/* Navigation */}
      <nav aria-label="Menú principal" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {/* Operaciones — no visible group label (UX writing decision) */}
        {operaciones.map((item) => (
          <NavItemEl key={item.href} item={item} onClose={onClose} />
        ))}

        {/* Gestión group */}
        <div className="pt-4">
          <p className="px-3 mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            Gestión
          </p>
          {gestion.map((item) => (
            <NavItemEl key={item.href} item={item} onClose={onClose} />
          ))}
        </div>
      </nav>

      {/* User info + logout */}
      <div className="border-t border-zinc-800 p-4 shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <UserAvatar fullName={user?.fullName ?? 'Usuario'} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-100 truncate">
              {user?.fullName ?? 'Usuario'}
            </p>
            {/* TODO US-104: replace with real studio name from store */}
            <p className="text-xs text-zinc-500 truncate">Mi Estudio</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
        >
          <span aria-hidden="true">🚪</span>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}

// ─── Public component ─────────────────────────────────────────────────────────

export interface AppSidebarProps {
  drawerOpen?: boolean
  onDrawerClose?: () => void
}

export function AppSidebar({ drawerOpen = false, onDrawerClose }: AppSidebarProps) {
  return (
    <>
      {/* Desktop sidebar — always visible on lg+ */}
      <aside
        aria-label="Barra lateral"
        className="hidden lg:flex lg:flex-col w-60 shrink-0 h-screen"
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer — conditionally shown */}
      {drawerOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onDrawerClose}
            data-testid="drawer-overlay"
            aria-hidden="true"
          />
          {/* Drawer panel */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            className="fixed inset-y-0 left-0 w-60 z-50 flex flex-col lg:hidden"
          >
            <SidebarContent onClose={onDrawerClose} />
          </aside>
        </>
      )}
    </>
  )
}
