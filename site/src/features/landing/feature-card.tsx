export interface FeatureCardProps {
  icon: string
  title: string
  description: string
}

export function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <article
      aria-label={title}
      className="group rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 transition-colors duration-200 hover:border-amber-500/50 hover:bg-zinc-900"
    >
      <span className="block text-4xl mb-4" aria-hidden="true">
        {icon}
      </span>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
    </article>
  )
}
