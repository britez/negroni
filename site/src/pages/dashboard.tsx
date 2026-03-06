import { useAuthStore } from '@/store/use-auth-store'

/**
 * Dashboard placeholder — Fase 1 scaffold.
 * Full dashboard implementation follows in later US.
 */
export function DashboardPage() {
  const user = useAuthStore((s) => s.user)

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-white">
          ¡Bienvenido, {user?.fullName ?? 'Founder'}! 🍸
        </h1>
        <p className="text-zinc-400">
          Tu estudio está listo. El panel completo llega pronto.
        </p>
      </div>
    </div>
  )
}
