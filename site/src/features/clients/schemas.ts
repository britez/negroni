import { z } from 'zod'

export const createClientSchema = z.object({
  fullName: z.string().min(2, 'Ingresá al menos 2 caracteres'),
  email: z.email('Email inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  medicalNotes: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

export type CreateClientFormValues = z.infer<typeof createClientSchema>
