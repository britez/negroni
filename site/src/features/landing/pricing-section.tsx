import { PLANS } from './data/plans'
import { PricingCard } from './pricing-card'

export function PricingSection() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-headline"
      className="bg-zinc-950 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Cabecera */}
        <div className="text-center mb-16">
          <h2
            id="pricing-headline"
            className="text-3xl lg:text-4xl font-extrabold text-white"
          >
            Planes para cada estudio
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Empezá gratis. Escalá cuando lo necesites.
          </p>
        </div>

        {/* Grid de cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {PLANS.map((plan) => (
            <PricingCard key={plan.id} {...plan} />
          ))}
        </div>

        {/* Nota legal */}
        <p className="mt-10 text-center text-sm text-zinc-500">
          Precios en pesos argentinos. Sin tarjeta de crédito para el plan Free.
        </p>
      </div>
    </section>
  )
}
