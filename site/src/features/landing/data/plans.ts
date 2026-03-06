export interface Plan {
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

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    priceNote: '/ mes',
    tagline: 'Para estudios con 1 artista. Sin límite de tiempo.',
    artists: '1 artista',
    storage: '500 MB',
    features: ['Agenda', 'CRM básico'],
    ctaLabel: 'Empezar gratis',
    ctaHref: '#early-access',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$12.000',
    priceNote: '/ mes',
    tagline: 'Para estudios en crecimiento. El más elegido.',
    artists: 'Hasta 5',
    storage: '5 GB',
    features: ['Agenda', 'CRM completo', 'Portfolio', 'Inventario', 'Reportes'],
    isFeatured: true,
    ctaLabel: 'Quiero el Pro',
    ctaHref: '#early-access?plan=pro',
  },
  {
    id: 'studio',
    name: 'Studio',
    price: '$25.000',
    priceNote: '/ mes',
    tagline: 'Para estudios grandes con múltiples artistas.',
    artists: 'Hasta 15',
    storage: '20 GB',
    features: ['Agenda', 'CRM completo', 'Portfolio', 'Inventario', 'Reportes', 'Notificaciones', 'API access'],
    ctaLabel: 'Quiero el Studio',
    ctaHref: '#early-access?plan=studio',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'A convenir',
    tagline: 'Para cadenas o franquicias. A medida.',
    artists: 'Ilimitados',
    storage: 'Ilimitado',
    features: ['Todo lo de Studio', 'Soporte dedicado', 'Onboarding personalizado'],
    ctaLabel: 'Hablemos',
    ctaHref: 'mailto:ventas@negroni.app',
  },
]
