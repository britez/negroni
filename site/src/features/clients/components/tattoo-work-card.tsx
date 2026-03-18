import type { TattooWork } from '@/types/client'
import { TattooWorkStatusBadge } from './tattoo-work-status-badge'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TattooWorkCardProps {
  work: TattooWork
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBudget(amount: number): string {
  return new Intl.NumberFormat('es-AR').format(amount)
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const STYLE_LABELS: Record<string, string> = {
  blackwork: 'Blackwork',
  realismo: 'Realismo',
  japones: 'Japonés',
  neotradicional: 'Neotradicional',
  acuarela: 'Acuarela',
  geometrico: 'Geométrico',
  dotwork: 'Dotwork',
  otro: 'Otro',
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TattooWorkCard({ work }: TattooWorkCardProps) {
  const {
    description,
    status,
    bodyArea,
    style,
    estimatedBudget,
    estimatedSessions,
    createdAt,
  } = work

  return (
    <article
      className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-3 hover:border-zinc-700 transition-colors"
      aria-label={`Trabajo: ${description}`}
    >
      {/* Header: description + badge */}
      <div className="flex items-start gap-2">
        <p className="text-sm font-medium text-white line-clamp-2 flex-1">
          {description}
        </p>
        <TattooWorkStatusBadge status={status} />
      </div>

      {/* Meta: bodyArea y style */}
      {(bodyArea || style) && (
        <div className="flex flex-wrap gap-2">
          {bodyArea && (
            <span className="inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
              {bodyArea}
            </span>
          )}
          {style && (
            <span className="inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
              {STYLE_LABELS[style] ?? style}
            </span>
          )}
        </div>
      )}

      {/* Estimaciones */}
      <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
        {estimatedBudget !== undefined && (
          <span>
            <span className="text-zinc-500">Presupuesto: </span>
            <span className="text-zinc-200">$ {formatBudget(estimatedBudget)}</span>
          </span>
        )}
        {estimatedSessions !== undefined && (
          <span>
            <span className="text-zinc-500">Sesiones: </span>
            <span className="text-zinc-200">{estimatedSessions}</span>
          </span>
        )}
      </div>

      {/* Footer: fecha */}
      <div className="flex justify-end pt-1 border-t border-zinc-800">
        <time
          dateTime={createdAt}
          className="text-xs text-zinc-500"
          aria-label={`Registrado: ${formatDate(createdAt)}`}
        >
          {formatDate(createdAt)}
        </time>
      </div>
    </article>
  )
}
