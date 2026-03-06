import { EarlyAccessForm } from './early-access-form'

export function EarlyAccessSection() {
  return (
    <section
      id="early-access"
      aria-labelledby="early-access-headline"
      className="bg-gradient-to-b from-amber-500/10 to-zinc-950 py-24 lg:py-32"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2
          id="early-access-headline"
          className="text-3xl sm:text-4xl font-bold text-white mb-4"
        >
          Sé el primero en probar Negroni
        </h2>
        <p className="text-zinc-400 text-lg mb-10">
          Acceso anticipado y gratuito para los primeros 50 estudios. Sin tarjeta de crédito.
        </p>
        <EarlyAccessForm />
      </div>
    </section>
  )
}
