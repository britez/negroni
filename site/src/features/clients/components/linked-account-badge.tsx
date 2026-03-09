// ─── Types ────────────────────────────────────────────────────────────────────

export interface LinkedAccountBadgeProps {
  linkedUserId: string | undefined
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LinkedAccountBadge({ linkedUserId }: LinkedAccountBadgeProps) {
  if (!linkedUserId) return null

  return (
    <span className="group relative inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-900/40 px-2 py-0.5 text-xs font-medium text-amber-300 border border-amber-700/50">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="w-3 h-3"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
            clipRule="evenodd"
          />
        </svg>
        Cuenta Negroni vinculada
      </span>

      {/* Tooltip */}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 hidden group-hover:block whitespace-normal w-64 rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-xs text-zinc-200 shadow-lg"
      >
        Este cliente tiene una cuenta activa en Negroni. Podrá ver el estado de sus trabajos cuando
        lancemos el portal de clientes.
      </span>
    </span>
  )
}
