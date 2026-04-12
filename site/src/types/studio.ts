// studio.ts — Tipos para disponibilidad del estudio

// ─── Enums ───────────────────────────────────────────────────────────────────

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export type BlockDuration = 15 | 30 | 60 | 90 | 120

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface DaySchedule {
  enabled: boolean
  openTime: string   // "HH:mm" — ej: "10:00"
  closeTime: string  // "HH:mm" — ej: "20:00"
}

export interface StudioAvailability {
  id: string
  studioId: string
  defaultBlockMin: BlockDuration
  schedule: Record<DayOfWeek, DaySchedule>
  createdAt: string   // ISO 8601
  updatedAt: string  // ISO 8601
}

// Request body para PUT — el backend espera el objeto completo (7 días)
export interface UpsertAvailabilityRequest {
  defaultBlockMin: BlockDuration
  schedule: Record<DayOfWeek, DaySchedule>
}

// ─── Blocks ──────────────────────────────────────────────────────────────────

export interface TimeBlock {
  startTime: string  // "HH:mm"
  endTime: string    // "HH:mm"
  available: boolean
}

export interface AvailabilityBlocksResponse {
  date: string                    // "YYYY-MM-DD"
  dayOfWeek: DayOfWeek
  defaultBlockMin: number
  blocks: TimeBlock[]
}
