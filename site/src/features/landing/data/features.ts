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
    description: 'Turnos por artista. El cliente recibe confirmación automática sin que hagas nada.',
  },
  {
    id: 'clients',
    icon: '👤',
    title: 'Historial de clientes',
    description: 'Todo sobre cada cliente en un solo lugar: sesiones, fotos, alergias y gustos.',
  },
  {
    id: 'payments',
    icon: '💰',
    title: 'Pagos y comisiones',
    description: 'Registrá señas y pagos. Calculá comisiones por artista automáticamente.',
  },
  {
    id: 'artists',
    icon: '🎨',
    title: 'Tu equipo, conectado',
    description: 'Invitá artistas por email. Cada uno gestiona su agenda y portfolio de forma independiente.',
  },
  {
    id: 'portfolio',
    icon: '🖼️',
    title: 'Portfolio digital',
    description: 'Galería pública para cada artista. Ideal para mandar a clientes antes de una sesión.',
  },
  {
    id: 'reports',
    icon: '📊',
    title: 'Reportes del negocio',
    description: 'Cuánto facturó cada artista, qué sesiones se perdieron, qué días son más ocupados.',
  },
]
