import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { UserAvatar } from './user-avatar'
import { NAV_ITEMS, type NavItem } from '@/utils/nav-items'

// ─── Individual nav item ──────────────────────────────────────────────────────

interface NavItemElProps {
  item: NavItem
  collapsed?: boolean
  onClose?: () => void
}

function NavItemEl({ item, collapsed = false, onClose }: NavItemElProps) {
  const iconEl = <span aria-hidden="true" className="text-base shrink-0">{item.icon}</span>

  const labelEl = !collapsed && <span className="flex-1 truncate">{item.label}</span>

  const comingBadge = !collapsed && (
    <span className="hidden group-hover:inline-flex items-center rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 whitespace-nowrap">
      Próximamente
    </span>
  )

  // Tooltip shown only in collapsed mode
  const tooltip = collapsed && (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full ml-3 z-50 hidden group-hover:flex items-center gap-1 whitespace-nowrap rounded-md bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-100 shadow-lg"
    >
      {item.label}
      {!item.available && (
        <span className="ml-1 rounded bg-zinc-700 px-1 py-0.5 text-[10px] text-zinc-400">
          Próximamente
        </span>
      )}
    </span>
  )

  const baseClass = `group relative flex items-center rounded-lg transition-colors text-sm ${
    collapsed ? 'justify-center px-0 py-2 w-10 mx-auto' : 'gap-3 px-3 py-2'
  }`

  if (!item.available) {
    return (
      <div
        aria-disabled="true"
        className={`${baseClass} text-zinc-400 opacity-40 cursor-default select-none`}
      >
        {iconEl}
        {labelEl}
        {comingBadge}
        {tooltip}
      </div>
    )
  }

  return (
    <NavLink
      to={item.href}
      end={item.href === '/dashboard'}
      onClick={onClose}
      className={({ isActive }) =>
        `${baseClass} ${
          isActive
            ? `bg-amber-500/10 text-amber-400 font-medium ${
                collapsed ? '' : 'border-l-2 border-amber-500'
              }`
            : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
        }`
      }
    >
      {iconEl}
      {labelEl}
      {tooltip}
    </NavLink>
  )
}

// ─── Sidebar body (shared between desktop aside and mobile drawer) ─────────────

interface SidebarContentProps {
  collapsed?: boolean
  onClose?: () => void
  onToggleCollapse?: () => void
}

function SidebarContent({ collapsed = false, onClose, onToggleCollapse }: SidebarContentProps) {
  const { logout, user } = useAuth()

  const operaciones = NAV_ITEMS.filter((i) => i.group === 'operaciones')
  const gestion = NAV_ITEMS.filter((i) => i.group === 'gestion')

  function handleLogout() {
    logout()
    onClose?.()
  }

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      {/* Logo + collapse toggle */}
      <div className="flex items-center h-14 px-3 border-b border-zinc-800 shrink-0">
        {!collapsed && (
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex-1 font-display text-xl font-bold text-amber-500 uppercase tracking-wider"
          >
            Negroni
          </Link>
        )}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
            className={`p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors shrink-0 ${
              collapsed ? 'mx-auto' : ''
            }`}
          >
            {collapsed ? '▶' : '◀'}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Menú principal" className={`flex-1 overflow-y-auto py-4 space-y-1 ${
        collapsed ? 'px-1' : 'px-3'
      }`}>
        {/* Operaciones — no visible group label */}
        {operaciones.map((item) => (
          <NavItemEl key={item.href} item={item} collapsed={collapsed} onClose={onClose} />
        ))}

        {/* Gestión group */}
        <div className="pt-4">
          {!collapsed && (
            <p className="px-3 mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
              Gestión
            </p>
          )}
          {collapsed && <div className="border-t border-zinc-800 mb-2" />}
          {gestion.map((item) => (
            <NavItemEl key={item.href} item={item} collapsed={collapsed} onClose={onClose} />
          ))}
        </div>
      </nav>

      {/* User info + logout */}
      <div className="border-t border-zinc-800 shrink-0 p-3">
        {collapsed ? (
          // Collapsed: only avatar (tooltip with name) + logout icon
          <div className="flex flex-col items-center gap-2">
            <div className="group relative">
              <UserAvatar fullName={user?.fullName ?? 'Usuario'} size="sm" />
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-3 z-50 hidden group-hover:flex whitespace-nowrap rounded-md bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-100 shadow-lg"
              >
                {user?.fullName ?? 'Usuario'}
              </span>
            </div>
            <div className="group relative">
              <button
                onClick={handleLogout}
                aria-label="Cerrar sesión"
                className="flex items-center justify-center w-10 h-8 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors text-base"
              >
                🚪
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-3 z-50 hidden group-hover:flex whitespace-nowrap rounded-md bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-100 shadow-lg"
              >
                Cerrar sesión
              </span>
            </div>
          </div>
        ) : (
          // Expanded: full user row + logout button
          <>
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
          </>
        )}
      </div>
    </div>
  )
}

// ─── Public component ─────────────────────────────────────────────────────────

export interface AppSidebarProps {
  collapsed?: boolean
  onToggleCollapse?: () => void
  drawerOpen?: boolean
  onDrawerClose?: () => void
}

export function AppSidebar({
  collapsed = false,
  onToggleCollapse,
  drawerOpen = false,
  onDrawerClose,
}: AppSidebarProps) {
  return (
    <>
      {/* Desktop sidebar — always visible on lg+, width animated */}
      <aside
        aria-label="Barra lateral"
        data-collapsed={collapsed}
        className={`hidden lg:flex lg:flex-col shrink-0 h-screen transition-all duration-300 ease-in-out ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      {/* Mobile drawer — always full width, no collapsed mode */}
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
