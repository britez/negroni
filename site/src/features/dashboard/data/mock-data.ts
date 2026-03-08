// TODO: reemplazar con React Query hook en Fase 2
// TODO: conectar a GET /api/v1/studios/:studioId/dashboard en Fase 2

export type AppointmentStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'

export type ClientClassification = 'new' | 'recurring' | 'vip'

export type TrendDirection = 'up' | 'down' | 'neutral'

// ─── KPI Cards ────────────────────────────────────────────────────────────────

export interface MockKpi {
  icon: string
  label: string
  value: string
  trend?: {
    text: string
    direction: TrendDirection
  }
}

export const MOCK_KPIS: MockKpi[] = [
  {
    icon: '💰',
    label: 'Ingresos hoy',
    value: '$45.000',
    trend: { text: '+12% vs ayer', direction: 'up' },
  },
  {
    icon: '🗓️',
    label: 'Turnos hoy',
    value: '6 turnos',
    trend: { text: '3 completados, 3 pendientes', direction: 'neutral' },
  },
  {
    icon: '👤',
    label: 'Clientes nuevos',
    value: '4 clientes',
    trend: { text: '+2 vs semana pasada', direction: 'up' },
  },
  {
    icon: '🎨',
    label: 'Artistas activos',
    value: '3 artistas',
  },
]

// ─── Today's Appointments ─────────────────────────────────────────────────────

export interface MockAppointment {
  id: string
  time: string
  clientName: string
  artistName: string
  duration: string
  status: AppointmentStatus
}

export const MOCK_APPOINTMENTS_TODAY: MockAppointment[] = [
  {
    id: 'appt-1',
    time: '10:00',
    clientName: 'Lucas Fernández',
    artistName: 'Rodrigo Cáceres',
    duration: '2 hs',
    status: 'confirmed',
  },
  {
    id: 'appt-2',
    time: '11:30',
    clientName: 'Ana Rodríguez',
    artistName: 'Valentina Torres',
    duration: '3 hs',
    status: 'in_progress',
  },
  {
    id: 'appt-3',
    time: '14:00',
    clientName: 'Matías Gómez',
    artistName: 'Rodrigo Cáceres',
    duration: '1.5 hs',
    status: 'pending',
  },
  {
    id: 'appt-4',
    time: '16:00',
    clientName: 'Sofía Martínez',
    artistName: 'Laura Méndez',
    duration: '2 hs',
    status: 'pending',
  },
  {
    id: 'appt-5',
    time: '18:00',
    clientName: 'Diego López',
    artistName: 'Valentina Torres',
    duration: '2 hs',
    status: 'confirmed',
  },
]

// ─── Recent Clients ───────────────────────────────────────────────────────────

export interface MockClient {
  id: string
  fullName: string
  lastVisit: string
  classification: ClientClassification
}

export const MOCK_RECENT_CLIENTS: MockClient[] = [
  {
    id: 'cli-1',
    fullName: 'Lucas Fernández',
    lastVisit: 'hace 2 días',
    classification: 'new',
  },
  {
    id: 'cli-2',
    fullName: 'Ana Rodríguez',
    lastVisit: 'hace 4 días',
    classification: 'vip',
  },
  {
    id: 'cli-3',
    fullName: 'Matías Gómez',
    lastVisit: 'hace 1 semana',
    classification: 'recurring',
  },
]
