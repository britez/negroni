// availability-form.tsx — Formulario de disponibilidad del estudio

import { useState, useEffect, useMemo } from 'react'
import { DAY_LABELS, BLOCK_DURATIONS, BLOCK_DURATION_LABELS, DAYS_OF_WEEK } from '../schemas'
import { AvailabilityDayRow } from './availability-day-row'
import type { StudioAvailability, DaySchedule, DayOfWeek, BlockDuration } from '@/types/studio'

export interface AvailabilityFormProps {
  initialValues: StudioAvailability | null
  isSubmitting: boolean
  onSubmit: (values: { defaultBlockMin: BlockDuration; schedule: Record<DayOfWeek, DaySchedule> }) => void
}

// Valores por defecto
const DEFAULT_SCHEDULE: Record<DayOfWeek, DaySchedule> = {
  monday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
  tuesday:   { enabled: false, openTime: '10:00', closeTime: '20:00' },
  wednesday: { enabled: false, openTime: '10:00', closeTime: '20:00' },
  thursday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
  friday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
  saturday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
  sunday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
}

const DEFAULT_BLOCK_MIN: BlockDuration = 60

// Helper: deep clone schedule para evitar referencias compartidas
function cloneSchedule(schedule: Record<DayOfWeek, DaySchedule>): Record<DayOfWeek, DaySchedule> {
  return {
    monday:    { ...schedule.monday },
    tuesday:   { ...schedule.tuesday },
    wednesday: { ...schedule.wednesday },
    thursday:  { ...schedule.thursday },
    friday:    { ...schedule.friday },
    saturday:  { ...schedule.saturday },
    sunday:    { ...schedule.sunday },
  }
}

export function AvailabilityForm({ initialValues, isSubmitting, onSubmit }: AvailabilityFormProps) {
  // Estado local del formulario - inicializado con defaults
  const [defaultBlockMin, setDefaultBlockMin] = useState<BlockDuration>(DEFAULT_BLOCK_MIN)
  const [schedule, setSchedule] = useState<Record<DayOfWeek, DaySchedule>>(() => cloneSchedule(DEFAULT_SCHEDULE))

  // Trackear si ya inicializamos para evitar re-renders problemáticos
  const [initialized, setInitialized] = useState(false)

  // Inicializar con los valores del backend cuando cargan
  // Solo corre UNA vez cuando initialValues cambia de null/undefined a un valor válido
  useEffect(() => {
    if (!initialized && initialValues) {
      // Usar el defaultBlockMin del backend o el default
      const blockMin = initialValues.defaultBlockMin ?? DEFAULT_BLOCK_MIN
      setDefaultBlockMin(blockMin as BlockDuration)
      
      // construir schedule desde el backend
      const newSchedule: Record<DayOfWeek, DaySchedule> = { ...DEFAULT_SCHEDULE }
      for (const day of DAYS_OF_WEEK) {
        const daySchedule = initialValues.schedule?.[day]
        if (daySchedule && daySchedule.enabled !== undefined) {
          // Deep clone cada day para evitar referencias compartidas
          newSchedule[day] = {
            enabled: daySchedule.enabled ?? false,
            openTime: daySchedule.openTime ?? '10:00',
            closeTime: daySchedule.closeTime ?? '20:00',
          }
        }
      }
      
      setSchedule(newSchedule)
      setInitialized(true)
    }
  }, [initialValues, initialized])

  // Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ defaultBlockMin, schedule })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Duración de turno */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label htmlFor="defaultBlockMin" className="text-sm font-medium text-zinc-300">
          Duración de cada turno:
        </label>
        <select
          id="defaultBlockMin"
          value={defaultBlockMin}
          onChange={(e) => setDefaultBlockMin(Number(e.target.value) as BlockDuration)}
          disabled={isSubmitting}
          className="px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-800 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
        >
          {BLOCK_DURATIONS.map((duration) => (
            <option key={duration} value={duration}>
              {BLOCK_DURATION_LABELS[duration]}
            </option>
          ))}
        </select>
      </div>

      {/* Días de la semana */}
      <div className="space-y-2">
        <h2 className="text-sm font-medium text-zinc-300">Horarios por día</h2>
        {DAYS_OF_WEEK.map((day) => (
          <AvailabilityDayRow
            key={day}
            day={day}
            label={DAY_LABELS[day]}
            value={schedule[day]}
            onChange={(day, value) => setSchedule(prev => ({ ...prev, [day]: value }))}
            disabled={isSubmitting}
          />
        ))}
      </div>

      {/* Mensaje informativo (CA-8) */}
      <p className="text-sm text-zinc-500">
        Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican.
      </p>

      {/* Botón submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Guardando…' : 'Guardar disponibilidad'}
      </button>
    </form>
  )
}