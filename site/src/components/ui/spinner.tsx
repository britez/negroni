export function Spinner() {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className="fixed inset-0 flex items-center justify-center bg-zinc-950"
    >
      <svg
        aria-hidden="true"
        className="animate-spin h-10 w-10 text-amber-500"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
    </div>
  )
}
