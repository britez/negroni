// availability-form-skeleton.tsx — Skeleton de carga para el formulario

export function AvailabilityFormSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Duración de turno skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="h-5 w-36 bg-zinc-700 rounded" />
        <div className="h-10 w-32 bg-zinc-700 rounded" />
      </div>

      {/* Días skeleton */}
      <div className="space-y-3">
        <div className="h-5 w-28 bg-zinc-700 rounded" />
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-3 px-4">
            <div className="w-10 h-6 bg-zinc-700 rounded" />
            <div className="w-24 h-5 bg-zinc-700 rounded" />
            <div className="flex-1 flex items-center gap-2">
              <div className="w-28 h-10 bg-zinc-700 rounded" />
              <div className="w-6 h-5 bg-zinc-700 rounded" />
              <div className="w-28 h-10 bg-zinc-700 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Mensaje skeleton */}
      <div className="h-4 w-80 bg-zinc-700 rounded" />

      {/* Botón skeleton */}
      <div className="h-10 w-48 bg-zinc-700 rounded" />
    </div>
  )
}
