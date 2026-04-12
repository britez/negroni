// availability-day-row.tsx — Fila por día: toggle + time inputs

import type { DayOfWeek, DaySchedule } from '@/types/studio'

// Default seguro si value es undefined
const DEFAULT_DAY_SCHEDULE: DaySchedule = {
  enabled: false,
  openTime: '10:00',
  closeTime: '20:00',
}

export interface AvailabilityDayRowProps {
  day: DayOfWeek
  label: string
  value: DaySchedule | undefined
  onChange: (day: DayOfWeek, value: DaySchedule) => void
  disabled?: boolean
}

export function AvailabilityDayRow({ day, label, value, onChange, disabled }: AvailabilityDayRowProps) {

  const safeValue = value ?? DEFAULT_DAY_SCHEDULE

  const handleToggle = () => {
    onChange(day, { ...safeValue, enabled: !safeValue.enabled })
  }

  const handleTimeChange = (field: 'openTime' | 'closeTime', newTime: string) => {
    onChange(day, { ...safeValue, [field]: newTime })
  }

  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded-lg border w-full" style={{
      backgroundColor: safeValue.enabled ? 'rgba(63, 63, 68, 0.3)' : 'rgba(39, 39, 42, 0.5)',
      borderColor: safeValue.enabled ? '#52525b' : '#3f3f46'
    }}>
      {/* Toggle - alineado a la izquierda */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className="w-9 h-6 rounded-full transition-colors relative flex-shrink-0"
        style={{ backgroundColor: safeValue.enabled ? '#10b981' : '#52525b' }}
        aria-label={`${label} ${safeValue.enabled ? 'habilitado' : 'deshabilitado'}`}
      >
        <span
          className="absolute top-1 bg-white w-4 h-4 rounded-full transition-transform"
          style={{ 
            left: '4px',
            transform: safeValue.enabled ? 'translateX(12px)' : 'translateX(0)' 
          }}
        />
      </button>

      {/* Label del día */}
      <span className="w-16 text-sm font-medium text-zinc-300 flex-shrink-0">{label}</span>

      {/* Horarios */}
      <div className="flex items-center gap-3">
        <input
          type="time"
          value={safeValue.openTime}
          onChange={(e) => handleTimeChange('openTime', e.target.value)}
          disabled={!safeValue.enabled || disabled}
          className="w-36 py-2 px-2 rounded-lg border text-sm flex-shrink-0"
          style={{
            backgroundColor: !safeValue.enabled || disabled ? '#3f3f46' : '#27272a',
            borderColor: '#52525b',
            color: !safeValue.enabled || disabled ? '#71717a' : '#e4e4e7'
          }}
        />
        <span className="text-zinc-500">→</span>
        <input
          type="time"
          value={safeValue.closeTime}
          onChange={(e) => handleTimeChange('closeTime', e.target.value)}
          disabled={!safeValue.enabled || disabled}
          className="w-36 py-2 px-2 rounded-lg border text-sm flex-shrink-0"
          style={{
            backgroundColor: !safeValue.enabled || disabled ? '#3f3f46' : '#27272a',
            borderColor: '#52525b',
            color: !safeValue.enabled || disabled ? '#71717a' : '#e4e4e7'
          }}
        />
      </div>
    </div>
  )
}
