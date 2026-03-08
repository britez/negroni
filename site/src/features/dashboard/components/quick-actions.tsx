// TODO: reemplazar con React Query hook en Fase 2

// ─── Types ────────────────────────────────────────────────────────────────────

interface QuickAction {
  icon: string
  label: string
  href: string
  available: boolean
}

// ─── Config ───────────────────────────────────────────────────────────────────

const QUICK_ACTIONS: QuickAction[] = [
  { icon: '🗓️', label: '+ Nuevo turno',    href: '/dashboard/agenda/nuevo',      available: false },
  { icon: '👤', label: '+ Nuevo cliente',  href: '/dashboard/clientes/nuevo',    available: false },
  { icon: '🎨', label: '+ Invitar artista',href: '/dashboard/artistas/invitar',  available: false },
  { icon: '📊', label: 'Ver reportes',     href: '/dashboard/reportes',          available: false },
]

// ─── Component ────────────────────────────────────────────────────────────────

export function QuickActions() {
  return (
    <section aria-label="Acciones rápidas">
      <h2 className="mb-4 text-base font-semibold text-white">Acciones rápidas</h2>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {QUICK_ACTIONS.map((action) => (
          <div
            key={action.href}
            className={[
              'flex flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-6 text-center',
              action.available
                ? 'cursor-pointer hover:border-zinc-700 hover:bg-zinc-800 transition-colors'
                : 'cursor-not-allowed opacity-60',
            ].join(' ')}
            role="button"
            aria-disabled={!action.available}
            tabIndex={action.available ? 0 : -1}
          >
            <span className="text-3xl" aria-hidden="true">{action.icon}</span>
            <span className="text-sm font-medium text-white">{action.label}</span>
            {!action.available && (
              <span className="rounded-full bg-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
                Próximamente
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
