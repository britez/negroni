import { EarlyAccessForm } from './early-access-form'

export function EarlyAccessSection() {
  return (
    <section
      id="early-access"
      aria-labelledby="early-access-headline"
      className="bg-zinc-950 py-24 lg:py-32"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2
          id="early-access-headline"
          className="text-3xl sm:text-4xl font-display font-bold uppercase text-white mb-4"
        >
          Unite a los primeros estudios en Negroni
        </h2>
        <p className="text-zinc-400 text-lg mb-10">
          Los primeros 50 estudios entran gratis. Sin tarjeta. Sin compromiso.
          <br />
          Una vez que abramos, te avisamos antes que a nadie.
        </p>
        <EarlyAccessForm />
      </div>
    </section>
  )
}
