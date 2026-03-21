import { DomainEntity } from '@/common/domain';

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const DAY_OF_WEEK_ORDER: DayOfWeek[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export interface DaySchedule {
  enabled: boolean;
  openTime: string;  // HH:mm — ej: "10:00"
  closeTime: string; // HH:mm — ej: "20:00"
}

export const ALLOWED_BLOCK_MINUTES = [15, 30, 60, 90, 120] as const;
export type AllowedBlockMin = (typeof ALLOWED_BLOCK_MINUTES)[number];

export class StudioAvailability extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public schedule: Record<DayOfWeek, DaySchedule>,
    public defaultBlockMin: number,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
