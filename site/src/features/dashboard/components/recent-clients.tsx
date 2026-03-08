import { UserAvatar } from '@/components/shared/user-avatar'
import { MOCK_RECENT_CLIENTS } from '../data/mock-data'
import type { MockClient, ClientClassification } from '../data/mock-data'

// TODO: reemplazar con React Query hook en Fase 2

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RecentClientsProps {
  clients?: MockClient[]
}

// ─── Config ───────────────────────────────────────────────────────────────────

const CLASSIFICATION_CONFIG: Record<ClientClassification, { label: string; className: string }> = {
  new:       { label: 'Nuevo',      className: 'bg-blue-900 text-blue-300' },
  recurring: { label: 'Recurrente', className: 'bg-emerald-900 text-emerald-300' },
  vip:       { label: 'VIP',        className: 'bg-amber-900 text-amber-300' },
}

// ─── Component ────────────────────────────────────────────────────────────────

export function RecentClients({ clients = MOCK_RECENT_CLIENTS }: RecentClientsProps) {
  return (
    <section aria-label="Clientes recientes">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-white">Clientes recientes</h2>
        {clients.length > 0 && (
          <a
            href="/dashboard/clientes"
            className="text-sm text-orange-400 hover:text-orange-300 transition-colors"
          >
            Ver todos los clientes →
          </a>
        )}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        {clients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center gap-3">
            <p className="text-zinc-400 text-sm">Todavía no tenés clientes registrados.</p>
            <a
              href="/dashboard/clientes/nuevo"
              className="text-sm text-orange-400 hover:text-orange-300 transition-colors"
            >
              Agregar el primero
            </a>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/60">
            {clients.map((client) => {
              const { label, className } = CLASSIFICATION_CONFIG[client.classification]
              return (
                <li key={client.id} className="flex items-center gap-4 px-5 py-4">
                  <UserAvatar fullName={client.fullName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white truncate">{client.fullName}</p>
                    <p className="text-xs text-zinc-400">{client.lastVisit}</p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
                  >
                    {label}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
