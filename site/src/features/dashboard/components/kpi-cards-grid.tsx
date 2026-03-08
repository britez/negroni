import { KpiCard } from './kpi-card'
import { MOCK_KPIS } from '../data/mock-data'
import type { MockKpi } from '../data/mock-data'

// TODO: reemplazar con React Query hook en Fase 2

// ─── Types ────────────────────────────────────────────────────────────────────

export interface KpiCardsGridProps {
  kpis?: MockKpi[]
}

// ─── Component ────────────────────────────────────────────────────────────────

export function KpiCardsGrid({ kpis = MOCK_KPIS }: KpiCardsGridProps) {
  return (
    <section aria-label="Métricas del día">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi, index) => (
          <KpiCard
            key={index}
            icon={kpi.icon}
            label={kpi.label}
            value={kpi.value}
            trend={kpi.trend}
          />
        ))}
      </div>
    </section>
  )
}
