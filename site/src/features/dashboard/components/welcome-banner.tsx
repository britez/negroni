import { useState } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface WelcomeBannerProps {
  /** ISO 8601 createdAt from the authenticated user */
  createdAt?: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const ONE_DAY_MS = 24 * 60 * 60 * 1000

export function isNewUser(createdAt: string | undefined, now: Date = new Date()): boolean {
  if (!createdAt) return false
  const created = new Date(createdAt)
  return now.getTime() - created.getTime() < ONE_DAY_MS
}

// ─── Component ────────────────────────────────────────────────────────────────

export function WelcomeBanner({ createdAt }: WelcomeBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed || !isNewUser(createdAt)) return null

  return (
    <div
      role="banner"
      className="relative rounded-xl border border-orange-800/40 bg-gradient-to-r from-orange-950 to-zinc-900 p-6"
    >
      <button
        type="button"
        aria-label="Cerrar banner de bienvenida"
        onClick={() => setDismissed(true)}
        className="absolute right-4 top-4 text-zinc-400 hover:text-white transition-colors"
      >
        ×
      </button>

      <div className="pr-8">
        <h2 className="text-lg font-bold text-white">¡Tu estudio está listo! 🍸</h2>
        <p className="mt-1 text-sm text-zinc-300">
          Empezá sumando a tus artistas y tus primeros clientes. Todo lo demás viene solo.
        </p>
        <button
          type="button"
          className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 transition-colors"
        >
          Invitar a mi primer artista
        </button>
      </div>
    </div>
  )
}
