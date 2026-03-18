import type { TattooWorkStatus } from '@/types/client'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TattooWorkStatusBadgeProps {
  status: TattooWorkStatus
}

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  TattooWorkStatus,
  { label: string; className: string }
> = {
  draft: {
    label: 'Consulta',
    className: 'bg-zinc-800 text-zinc-300',
  },
  quoted: {
    label: 'Presupuestado',
    className: 'bg-blue-900/50 text-blue-300',
  },
  scheduled: {
    label: 'Turno agendado',
    className: 'bg-yellow-900/50 text-yellow-300',
  },
  in_progress: {
    label: 'En proceso',
    className: 'bg-violet-900/50 text-violet-300',
  },
  completed: {
    label: 'Terminado',
    className: 'bg-emerald-900/50 text-emerald-300',
  },
  cancelled: {
    label: 'Cancelado',
    className: 'bg-red-900/50 text-red-300',
  },
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TattooWorkStatusBadge({ status }: TattooWorkStatusBadgeProps) {
  const { label, className } = STATUS_CONFIG[status]

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  )
}
