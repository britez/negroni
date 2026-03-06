import { TESTIMONIALS } from './data/testimonials'
import { TestimonialCard } from './testimonial-card'

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-headline"
      className="bg-zinc-900/30 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Cabecera */}
        <div className="text-center mb-16">
          <h2
            id="testimonials-headline"
            className="text-3xl lg:text-4xl font-extrabold text-white"
          >
            Lo que dicen los estudios que ya usan Negroni
          </h2>
        </div>

        {/* Grid de testimonios */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((testimonial) => (
            <TestimonialCard key={testimonial.id} {...testimonial} />
          ))}
        </div>
      </div>
    </section>
  )
}
