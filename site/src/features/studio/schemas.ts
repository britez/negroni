// schemas.ts — Zod schemas para disponibilidad del estudio

import { z } from 'zod'
import type { DayOfWeek, BlockDuration } from '@/types/studio'

// ─── Constantes ───────────────────────────────────────────────────────────────

export const DAYS_OF_WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const satisfies readonly DayOfWeek[]

export const BLOCK_DURATIONS = [15, 30, 60, 90, 120] as const satisfies readonly BlockDuration[]

export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday:    'Lunes',
  tuesday:   'Martes',
  wednesday: 'Miércoles',
  thursday:  'Jueves',
  friday:    'Viernes',
  saturday:  'Sábado',
  sunday:    'Domingo',
}

export const BLOCK_DURATION_LABELS: Record<BlockDuration, string> = {
  15:  '15 min',
  30:  '30 min',
  60:  '1 hora',
  90:  '1 hora 30 min',
  120: '2 horas',
}

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

const dayScheduleSchema = z.object({
  enabled:   z.boolean(),
  openTime:  z.string().regex(timePattern, 'Formato de hora inválido (HH:mm)'),
  closeTime: z.string().regex(timePattern, 'Formato de hora inválido (HH:mm)'),
}).refine(
  (data) => !data.enabled || data.openTime < data.closeTime,
  {
    message: 'El horario de cierre debe ser posterior al de apertura',
    path: ['closeTime'],
  }
)

// ─── Schema principal ─────────────────────────────────────────────────────────

// availabilitySchema — cubre el formulario AvailabilityForm
// Notas:
//   - Los 7 días son siempre requeridos (PUT envía el Record completo)
//   - La validación de openTime/closeTime solo aplica si enabled:true
//   - defaultBlockMin usa z.union sobre literales numéricos (no z.number())

export const availabilitySchema = z.object({
  defaultBlockMin: z.union([
    z.literal(15),
    z.literal(30),
    z.literal(60),
    z.literal(90),
    z.literal(120),
  ]),
  schedule: z.object({
    monday:    dayScheduleSchema,
    tuesday:   dayScheduleSchema,
    wednesday: dayScheduleSchema,
    thursday:  dayScheduleSchema,
    friday:    dayScheduleSchema,
    saturday:  dayScheduleSchema,
    sunday:    dayScheduleSchema,
  }),
})

export type AvailabilityFormValues = z.infer<typeof availabilitySchema>

// ─── Defaults ────────────────────────────────────────────────────────────────

// Valores por defecto cuando no hay configuración previa (primer setup)
export const DEFAULT_AVAILABILITY_VALUES: AvailabilityFormValues = {
  defaultBlockMin: 60,
  schedule: {
    monday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
    tuesday:   { enabled: false, openTime: '10:00', closeTime: '20:00' },
    wednesday: { enabled: false, openTime: '10:00', closeTime: '20:00' },
    thursday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
    friday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
    saturday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
    sunday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
  },
}
