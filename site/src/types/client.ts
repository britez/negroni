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
