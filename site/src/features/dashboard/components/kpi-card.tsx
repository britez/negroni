import type { MockKpi } from '../data/mock-data'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface KpiCardProps {
  icon: string
  label: string
  value: string
  trend?: {
    text: string
    direction: 'up' | 'down' | 'neutral'
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const TREND_COLOR: Record<'up' | 'down' | 'neutral', string> = {
  up:      'text-emerald-400',
  down:    'text-red-400',
  neutral: 'text-zinc-400',
}

// ─── Component ────────────────────────────────────────────────────────────────

export function KpiCard({ icon, label, value, trend }: KpiCardProps) {
  return (
    <div className="cursor-default rounded-xl border border-zinc-800 bg-zinc-900 p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl" aria-hidden="true">{icon}</span>
        <span className="text-sm font-medium text-zinc-400">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {trend && (
        <p className={`text-xs ${TREND_COLOR[trend.direction]}`}>
          {trend.text}
        </p>
      )}
    </div>
  )
}

// ─── Re-export type alias so consumers can use MockKpi directly ───────────────

export type { MockKpi }
