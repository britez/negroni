import { FEATURES } from './data/features'
import { FeatureCard } from './feature-card'

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-headline"
      className="bg-zinc-950 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Cabecera */}
        <div className="text-center mb-16">
          <h2
            id="features-headline"
            className="text-3xl lg:text-4xl font-display font-bold uppercase text-white"
          >
            Todo lo que un estudio de tattoo necesita
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Desde la agenda hasta el portfolio. Sin apps extras, sin Excel.
          </p>
        </div>

        {/* Grid de cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <FeatureCard
              key={feature.id}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
