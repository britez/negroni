import { Inject, Injectable } from '@nestjs/common';
import {
  STUDIO_REPOSITORY,
  IStudioRepository,
} from '@/domain/studios/studio.repository.port';
import {
  STUDIO_AVAILABILITY_REPOSITORY,
  IStudioAvailabilityRepository,
} from '@/domain/studios/studio-availability.repository.port';
import {
  APPOINTMENT_REPOSITORY,
  IAppointmentRepository,
} from '@/domain/appointments/appointment.repository.port';
import { DayOfWeek } from '@/domain/studios/studio-availability.entity';
import { StudioNotFoundException } from '@/domain/studios/studio.exceptions';

export interface GetAvailableBlocksInput {
  studioId: string;
  date: string; // YYYY-MM-DD — validado en controller antes de llegar aquí
}

export interface TimeBlock {
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  available: boolean;
}

export interface GetAvailableBlocksOutput {
  date: string;
  dayOfWeek: DayOfWeek;
  defaultBlockMin: number | null;
  blocks: TimeBlock[];
}

const UTC_DAY_INDEX_TO_DAY_OF_WEEK: DayOfWeek[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

function toMinutes(time: string): number {
  const [h, m] = time.split(':');
  return parseInt(h, 10) * 60 + parseInt(m, 10);
}

function minutesToHHmm(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function dateToDayOfWeek(date: string): DayOfWeek {
  const utcDay = new Date(date + 'T00:00:00Z').getUTCDay();
  return UTC_DAY_INDEX_TO_DAY_OF_WEEK[utcDay];
}

@Injectable()
export class GetAvailableBlocksUseCase {
  constructor(
    @Inject(STUDIO_REPOSITORY)
    private readonly studioRepository: IStudioRepository,
    @Inject(STUDIO_AVAILABILITY_REPOSITORY)
    private readonly availabilityRepository: IStudioAvailabilityRepository,
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointmentRepository: IAppointmentRepository,
  ) {}

  async execute(input: GetAvailableBlocksInput): Promise<GetAvailableBlocksOutput> {
    const studio = await this.studioRepository.findById(input.studioId);
    if (!studio) {
      throw new StudioNotFoundException(input.studioId);
    }

    const dayOfWeek = dateToDayOfWeek(input.date);

    const availability = await this.availabilityRepository.findByStudio(input.studioId);
    if (!availability) {
      return {
        date: input.date,
        dayOfWeek,
        defaultBlockMin: null,
        blocks: [],
      };
    }

    const daySchedule = availability.schedule[dayOfWeek];
    if (!daySchedule.enabled) {
      return {
        date: input.date,
        dayOfWeek,
        defaultBlockMin: availability.defaultBlockMin,
        blocks: [],
      };
    }

    const openMin = toMinutes(daySchedule.openTime);
    const closeMin = toMinutes(daySchedule.closeTime);
    const blockMin = availability.defaultBlockMin;

    const blocks: TimeBlock[] = [];
    for (let start = openMin; start + blockMin <= closeMin; start += blockMin) {
      const end = start + blockMin;
      blocks.push({
        startTime: minutesToHHmm(start),
        endTime: minutesToHHmm(end),
        available: true, // will be updated below
      });
    }

    const appointments = await this.appointmentRepository.findByStudioAndDate(
      input.studioId,
      input.date,
    );

    const activeAppointments = appointments.filter((apt) => apt.status !== 'cancelled');

    for (const block of blocks) {
      const blockStart = toMinutes(block.startTime);
      const blockEnd = toMinutes(block.endTime);

      block.available = !activeAppointments.some((apt) => {
        const aptHH = apt.scheduledAt.getUTCHours();
        const aptMM = apt.scheduledAt.getUTCMinutes();
        const aptStart = aptHH * 60 + aptMM;
        const aptEnd = aptStart + apt.durationMin;
        // Semi-open interval overlap: [a,b) ∩ [c,d) ≠ ∅ iff a < d && c < b
        return aptStart < blockEnd && blockStart < aptEnd;
      });
    }

    return {
      date: input.date,
      dayOfWeek,
      defaultBlockMin: availability.defaultBlockMin,
      blocks,
    };
  }
}
