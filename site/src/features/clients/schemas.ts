import { z } from 'zod'

export const createClientSchema = z.object({
  fullName: z.string().min(2, 'Ingresá al menos 2 caracteres'),
  email: z.email('Email inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  medicalNotes: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

export type CreateClientFormValues = z.infer<typeof createClientSchema>

// ─── TattooWork schema ────────────────────────────────────────────────────────

export const TATTOO_STYLE_VALUES = [
  'blackwork',
  'realismo',
  'japones',
  'neotradicional',
  'acuarela',
  'geometrico',
  'dotwork',
  'otro',
] as const

export const createTattooWorkSchema = z.object({
  description: z.string().min(5, 'Describí el trabajo (mín. 5 caracteres)'),
  bodyArea: z.string().optional(),
  style: z.enum(TATTOO_STYLE_VALUES).optional().or(z.literal('')),
  estimatedSessions: z.coerce
    .number()
    .int()
    .min(1)
    .max(20)
    .optional()
    .or(z.literal('')),
  estimatedBudget: z.coerce.number().min(0).optional().or(z.literal('')),
  artistId: z.string().uuid().optional().or(z.literal('')),
  notes: z.string().optional(),
})

// z.input preserva los tipos tal como los ingresa el formulario (con '' para campos opcionales)
export type CreateTattooWorkFormValues = z.input<typeof createTattooWorkSchema>
