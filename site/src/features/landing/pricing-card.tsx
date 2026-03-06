export interface PricingCardProps {
  id: string
  name: string
  price: string
  priceNote?: string
  tagline?: string
  artists: string
  storage: string
  features: string[]
  isFeatured?: boolean
  ctaLabel: string
  ctaHref: string
}

export function PricingCard({
  name,
  price,
  priceNote,
  tagline,
  artists,
  storage,
  features,
  isFeatured = false,
  ctaLabel,
  ctaHref,
}: PricingCardProps) {
  return (
    <article
      aria-label={`Plan ${name}`}
      className={[
        'relative rounded-2xl p-6 flex flex-col gap-6',
        isFeatured
          ? 'border-2 border-amber-500 bg-zinc-900'
          : 'border border-zinc-800 bg-zinc-900/50',
      ].join(' ')}
    >
      {isFeatured && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-500 text-black text-xs font-bold whitespace-nowrap">
          Más popular
        </span>
      )}

      {/* Cabecera: nombre + precio */}
      <div>
        <h3 className="text-lg font-display font-bold uppercase text-white">{name}</h3>
        {tagline && (
          <p className="mt-1 text-xs text-zinc-500">{tagline}</p>
        )}
        <div className="mt-3 flex items-end gap-1">
          <span className="text-4xl font-display font-bold text-white">{price}</span>
          {priceNote && (
            <span className="text-sm text-zinc-400 mb-1">{priceNote}</span>
          )}
        </div>
      </div>

      {/* Capacidades */}
      <ul className="space-y-2 text-sm text-zinc-300 flex-1">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <span aria-hidden="true" className="text-amber-400 mt-0.5">✅</span>
            {feature}
          </li>
        ))}
        <li className="flex items-start gap-2 text-zinc-400">
          <span aria-hidden="true" className="mt-0.5">👤</span>
          {artists}
        </li>
        <li className="flex items-start gap-2 text-zinc-400">
          <span aria-hidden="true" className="mt-0.5">💾</span>
          {storage}
        </li>
      </ul>

      {/* CTA */}
      <a
        href={ctaHref}
        className={[
          'inline-flex items-center justify-center rounded-xl px-6 py-3 text-base font-semibold transition-colors duration-150 text-center',
          isFeatured
            ? 'bg-amber-500 text-black hover:bg-amber-400'
            : 'border border-amber-500 text-amber-500 bg-transparent hover:bg-amber-500/10',
        ].join(' ')}
      >
        {ctaLabel}
      </a>
    </article>
  )
}
