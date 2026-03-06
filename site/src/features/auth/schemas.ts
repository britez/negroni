import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
})

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Ingresá tu nombre completo'),
  email: z.email('Email inválido'),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .refine((v) => /[A-Z]/.test(v), 'Debe tener al menos una mayúscula')
    .refine((v) => /[0-9]/.test(v), 'Debe tener al menos un número'),
  studioName: z.string().min(2, 'Ingresá el nombre de tu estudio'),
  studioSlug: z
    .string()
    .min(2, 'Mínimo 2 caracteres')
    .max(80, 'Máximo 80 caracteres')
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  acceptTerms: z
    .boolean()
    .refine((v) => v === true, { message: 'Debés aceptar los términos' }),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
