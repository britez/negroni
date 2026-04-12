export interface NavItem {
  label: string
  icon: string
  href: string
  available: boolean
  group: 'operaciones' | 'gestion'
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Inicio',        icon: '🏠',  href: '/dashboard',             available: true,  group: 'operaciones' },
  { label: 'Agenda',        icon: '🗓️',  href: '/dashboard/agenda',      available: false, group: 'operaciones' },
  { label: 'Clientes',      icon: '👤',  href: '/clientes',             available: true,  group: 'operaciones' },
  { label: 'Artistas',      icon: '🎨',  href: '/dashboard/artistas',    available: false, group: 'operaciones' },
  { label: 'Facturación',   icon: '💳',  href: '/dashboard/facturacion', available: false, group: 'gestion'     },
  { label: 'Portfolio',     icon: '🖼️',  href: '/dashboard/portfolio',   available: false, group: 'gestion'     },
  { label: 'Inventario',    icon: '📦',  href: '/dashboard/inventario',  available: false, group: 'gestion'     },
  { label: 'Reportes',      icon: '📊',  href: '/dashboard/reportes',    available: false, group: 'gestion'     },
  { label: 'Configuración', icon: '⚙️',  href: '/configuracion',        available: true,  group: 'gestion'     },
]
