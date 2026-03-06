export interface Plan {
  id: string
  name: string
  price: string
  priceNote?: string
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
    artists: '1 artista',
    storage: '500 MB',
    features: ['Agenda', 'CRM básico'],
    ctaLabel: 'Comenzar gratis',
    ctaHref: '#early-access',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$12.000',
    priceNote: '/ mes',
    artists: 'Hasta 5',
    storage: '5 GB',
    features: ['Agenda', 'CRM completo', 'Portfolio', 'Inventario', 'Reportes'],
    isFeatured: true,
    ctaLabel: 'Elegir plan',
    ctaHref: '#early-access?plan=pro',
  },
  {
    id: 'studio',
    name: 'Studio',
    price: '$25.000',
    priceNote: '/ mes',
    artists: 'Hasta 15',
    storage: '20 GB',
    features: ['Agenda', 'CRM completo', 'Portfolio', 'Inventario', 'Reportes', 'Notificaciones', 'API access'],
    ctaLabel: 'Elegir plan',
    ctaHref: '#early-access?plan=studio',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'A convenir',
    artists: 'Ilimitados',
    storage: 'Ilimitado',
    features: ['Todo lo de Studio', 'Soporte dedicado', 'Onboarding personalizado'],
    ctaLabel: 'Contactar ventas',
    ctaHref: 'mailto:ventas@negroni.app',
  },
]
