export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-lg mx-auto lg:mx-0 lg:max-w-none"
    >
      {/* Glow de fondo */}
      <div className="absolute -inset-4 rounded-3xl bg-amber-500/10 blur-2xl" />

      {/* Tarjeta que simula el dashboard */}
      <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-2xl">
        {/* Barra de título tipo ventana */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900/80">
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <span className="w-3 h-3 rounded-full bg-green-500/70" />
          <span className="ml-4 text-xs text-zinc-500 font-mono">🍸 negroni.app — dashboard</span>
        </div>

        {/* Contenido del mock */}
        <div className="p-6 space-y-5">
          {/* Fila de métricas */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Citas hoy', value: '8' },
              { label: 'Clientes', value: '142' },
              { label: 'Ingresos', value: '$3.2k' },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="rounded-xl bg-zinc-800 p-3 border border-zinc-700/50"
              >
                <p className="text-xs text-zinc-500">{label}</p>
                <p className="text-xl font-display font-bold uppercase text-amber-400 mt-1">{value}</p>
              </div>
            ))}
          </div>

          {/* Lista de citas del día */}
          <div className="space-y-2">
            <p className="text-xs font-display font-bold text-zinc-500 uppercase tracking-wider">
              Próximas citas
            </p>
            {[
              { name: 'Carlos M.', time: '10:00', artist: 'Ana', style: 'Traditional' },
              { name: 'Sofia R.', time: '12:30', artist: 'Luis', style: 'Blackwork' },
              { name: 'Diego P.', time: '15:00', artist: 'Ana', style: 'Neo-trad' },
            ].map(({ name, time, artist, style }) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-lg bg-zinc-800/60 px-3 py-2 border border-zinc-700/30"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-amber-500">{time}</span>
                  <div>
                    <p className="text-sm font-medium text-white">{name}</p>
                    <p className="text-xs text-zinc-500">
                      {artist} · {style}
                    </p>
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">
                  Confirmada
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
