import { Link } from 'react-router-dom'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TattooWorksEmptyStateProps {
  clientId: string
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TattooWorksEmptyState({ clientId }: TattooWorksEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center gap-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800 text-4xl">
        🖊
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-zinc-200">
          Este cliente todavía no tiene trabajos registrados
        </p>
        <p className="text-sm text-zinc-400">
          Capturá la idea antes de que se enfríe.
        </p>
      </div>

      <Link
        to={`/clientes/${clientId}/trabajos/nuevo`}
        className="mt-2 inline-flex items-center rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors"
      >
        Registrar el primer trabajo
      </Link>
    </div>
  )
}
