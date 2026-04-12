// features/studio — public API

export { AvailabilityForm } from './components/availability-form'
export { AvailabilityDayRow } from './components/availability-day-row'
export { AvailabilityFormSkeleton } from './components/availability-form-skeleton'

export { useStudioAvailability } from './hooks/use-studio-availability'
export { useUpsertAvailability } from './hooks/use-upsert-availability'

export { availabilitySchema } from './schemas'
export type { AvailabilityFormValues } from './schemas'

// Tipos
export type {
  DayOfWeek,
  BlockDuration,
  DaySchedule,
  StudioAvailability,
  UpsertAvailabilityRequest,
  TimeBlock,
  AvailabilityBlocksResponse,
} from '@/types/studio'
