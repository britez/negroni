import { useAuth } from '@/features/auth/hooks/use-auth'
import { getGreeting, formatTodayLong } from '@/features/dashboard/utils/greeting'
import { WelcomeBanner } from '@/features/dashboard/components/welcome-banner'
import { KpiCardsGrid } from '@/features/dashboard/components/kpi-cards-grid'
import { TodayAppointments } from '@/features/dashboard/components/today-appointments'
import { QuickActions } from '@/features/dashboard/components/quick-actions'
import { RecentClients } from '@/features/dashboard/components/recent-clients'

// TODO: conectar a GET /api/v1/studios/:studioId/dashboard en Fase 2

export function DashboardPage() {
  const { user } = useAuth()

  const greeting = getGreeting(user?.fullName ?? 'Founder')
  const dateLabel = formatTodayLong()
  // Build subtitle: "lunes 9 de marzo · Ink & Soul Tattoo"
  // studioId is the id — studio name not yet available in store; will come from Fase 2 API
  const subtitle = dateLabel

  return (
    <div className="min-h-full bg-zinc-950 px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Section 1 — Greeting */}
        <header>
          <h1 className="text-2xl font-bold text-white lg:text-3xl">{greeting}</h1>
          <p className="mt-1 text-sm text-zinc-400 capitalize">{subtitle}</p>
        </header>

        {/* Section 6 — Welcome banner (new users only) */}
        <WelcomeBanner createdAt={user?.createdAt} />

        {/* Section 2 — KPI cards */}
        <KpiCardsGrid />

        {/* Section 3 — Today's appointments */}
        <TodayAppointments />

        {/* Section 4 — Quick actions */}
        <QuickActions />

        {/* Section 5 — Recent clients */}
        <RecentClients />

      </div>
    </div>
  )
}
