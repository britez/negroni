export interface TestimonialCardProps {
  name: string
  role: string
  studio: string
  city: string
  quote: string
  avatarInitials: string
  avatarColor: string
}

export function TestimonialCard({
  name,
  role,
  studio,
  city,
  quote,
  avatarInitials,
  avatarColor,
}: TestimonialCardProps) {
  return (
    <figure
      aria-label={`Testimonio de ${name}`}
      className="rounded-2xl bg-zinc-900 p-6 flex flex-col gap-4"
    >
      {/* Comilla decorativa */}
      <span aria-hidden="true" className="text-5xl font-serif text-amber-500/60 leading-none -mb-2">
        "
      </span>

      <blockquote>
        <p className="text-zinc-300 text-base leading-relaxed italic">{quote}</p>
      </blockquote>

      <figcaption className="flex items-center gap-3 mt-auto">
        {/* Avatar con iniciales */}
        <div
          aria-hidden="true"
          className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0 ${avatarColor}`}
        >
          {avatarInitials}
        </div>

        {/* Nombre y rol */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">{name}</p>
          <p className="text-zinc-500 text-xs truncate">
            {role} · {studio}, {city}
          </p>
        </div>

        {/* Badge */}
        <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 whitespace-nowrap">
          Early adopter
        </span>
      </figcaption>
    </figure>
  )
}
