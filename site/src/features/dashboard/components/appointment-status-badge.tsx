import type { AppointmentStatus } from '../data/mock-data'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AppointmentStatusBadgeProps {
  status: AppointmentStatus
}

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; className: string }> = {
  pending:     { label: 'Pendiente',  className: 'bg-zinc-700 text-zinc-300' },
  confirmed:   { label: 'Confirmado', className: 'bg-blue-900 text-blue-300' },
  in_progress: { label: 'En curso',   className: 'bg-orange-900 text-orange-300' },
  completed:   { label: 'Completado', className: 'bg-emerald-900 text-emerald-300' },
  cancelled:   { label: 'Cancelado',  className: 'bg-red-900 text-red-300' },
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AppointmentStatusBadge({ status }: AppointmentStatusBadgeProps) {
  const { label, className } = STATUS_CONFIG[status]

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  )
}
