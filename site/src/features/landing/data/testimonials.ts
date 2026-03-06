// TODO: reemplazar con testimonios reales en Fase 1

export interface Testimonial {
  id: string
  name: string
  role: string
  studio: string
  city: string
  quote: string
  avatarInitials: string
  avatarColor: string
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'valentina',
    name: 'Valentina Torres',
    role: 'Founder',
    studio: 'Black Mamba Tattoo Studio',
    city: 'CABA',
    quote:
      'Antes manejaba todo por WhatsApp. Ahora el estudio funciona solo mientras yo tatúo.',
    avatarInitials: 'VT',
    avatarColor: 'bg-rose-600',
  },
  {
    id: 'rodrigo',
    name: 'Rodrigo Cáceres',
    role: 'Founder',
    studio: 'Inkside Estudio',
    city: 'Córdoba',
    quote:
      'El módulo de clientes me cambió la vida. Sé exactamente qué le hice a cada persona.',
    avatarInitials: 'RC',
    avatarColor: 'bg-violet-600',
  },
  {
    id: 'laura',
    name: 'Laura Méndez',
    role: 'Host',
    studio: 'Línea Fina Tattoo',
    city: 'Rosario',
    quote:
      'Mis artistas se incorporaron en minutos. La invitación por email es simplísima.',
    avatarInitials: 'LM',
    avatarColor: 'bg-teal-600',
  },
]
