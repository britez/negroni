export interface Client {
  id: string
  studioId: string
  fullName: string
  email: string | undefined
  phone: string | undefined
  medicalNotes: string | undefined
  tags: string[]
  linkedUserId: string | undefined
  createdByUserId: string
  createdAt: string
}

export interface CreateClientDto {
  fullName: string
  email?: string
  phone?: string
  medicalNotes?: string
  tags?: string[]
}

// ─── TattooWork ───────────────────────────────────────────────────────────────

export type TattooWorkStatus =
  | 'draft'
  | 'quoted'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

export type TattooStyle =
  | 'blackwork'
  | 'realismo'
  | 'japones'
  | 'neotradicional'
  | 'acuarela'
  | 'geometrico'
  | 'dotwork'
  | 'otro'

export interface TattooWork {
  id: string
  studioId: string
  clientId: string
  artistId?: string
  description: string
  bodyArea?: string
  style?: TattooStyle
  estimatedSessions?: number
  estimatedBudget?: number
  notes?: string
  status: TattooWorkStatus
  createdByUserId: string
  createdAt: string
}

export interface CreateTattooWorkDto {
  description: string
  bodyArea?: string
  style?: TattooStyle
  estimatedSessions?: number
  estimatedBudget?: number
  notes?: string
  artistId?: string
}
