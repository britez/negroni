export interface Feature {
  id: string
  icon: string
  title: string
  description: string
}

export const FEATURES: Feature[] = [
  {
    id: 'agenda',
    icon: '🗓️',
    title: 'Agenda inteligente',
    description: 'Turnos por artista, con confirmación automática al cliente.',
  },
  {
    id: 'clients',
    icon: '👤',
    title: 'CRM de clientes',
    description: 'Ficha completa con historial, fotos, alergias y preferencias.',
  },
  {
    id: 'payments',
    icon: '💰',
    title: 'Control de pagos',
    description: 'Señas, pagos y comisiones por artista en tiempo real.',
  },
  {
    id: 'artists',
    icon: '🎨',
    title: 'Gestión de artistas',
    description: 'Invitá a tu equipo por email y configurá sus comisiones.',
  },
  {
    id: 'portfolio',
    icon: '🖼️',
    title: 'Portfolio digital',
    description: 'Galería pública por artista y estudio, compartible con clientes.',
  },
  {
    id: 'reports',
    icon: '📊',
    title: 'Reportes y métricas',
    description: 'Dashboard con el rendimiento de tu negocio en tiempo real.',
  },
]
