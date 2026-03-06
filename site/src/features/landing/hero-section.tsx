import { Button } from '@/components/ui/button'
import { HeroVisual } from './hero-visual'

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-headline"
      className="relative bg-zinc-950 min-h-screen flex items-center overflow-hidden"
    >
      {/* Glow de fondo con identidad amber */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(245,158,11,0.15),transparent)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-6 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Columna izquierda — contenido */}
          <div>
            <h1
              id="hero-headline"
              className="text-4xl lg:text-6xl font-display font-bold uppercase text-white leading-tight tracking-wide"
            >
              Tu estudio de tattoo,{' '}
              <br className="hidden sm:block" />
              <span className="text-amber-400 italic">finalmente bajo control</span>
            </h1>

            <p className="mt-6 text-lg lg:text-xl text-zinc-400 max-w-lg leading-relaxed">
              Agenda, clientes, pagos y portfolio en un solo lugar.
              <br />
              Sin planillas, sin WhatsApp, sin caos.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  document.getElementById('early-access')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                Quiero acceso anticipado
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                Ver planes
              </Button>
            </div>
          </div>

          {/* Columna derecha — visual */}
          <HeroVisual />
        </div>
      </div>
    </section>
  )
}
