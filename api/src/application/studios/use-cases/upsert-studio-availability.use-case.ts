import { Inject, Injectable } from '@nestjs/common';
import {
  STUDIO_REPOSITORY,
  IStudioRepository,
  STUDIO_MEMBERSHIP_REPOSITORY,
  IStudioMembershipRepository,
} from '@/domain/studios/studio.repository.port';
import {
  STUDIO_AVAILABILITY_REPOSITORY,
  IStudioAvailabilityRepository,
} from '@/domain/studios/studio-availability.repository.port';
import { StudioAvailability, DayOfWeek, DaySchedule, DAY_OF_WEEK_ORDER } from '@/domain/studios/studio-availability.entity';
import { StudioNotFoundException } from '@/domain/studios/studio.exceptions';
import { StudioAvailabilityForbiddenException, StudioAvailabilityInvalidScheduleException } from '@/domain/studios/studio-availability.exceptions';
import { StudioRole } from '@/common/enums/studio-role.enum';

export interface UpsertStudioAvailabilityInput {
  studioId: string;
  requesterId: string;
  schedule: Record<DayOfWeek, DaySchedule>;
  defaultBlockMin: 15 | 30 | 60 | 90 | 120;
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':');
  return parseInt(h, 10) * 60 + parseInt(m, 10);
}

@Injectable()
export class UpsertStudioAvailabilityUseCase {
  constructor(
    @Inject(STUDIO_REPOSITORY)
    private readonly studioRepository: IStudioRepository,
    @Inject(STUDIO_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: IStudioMembershipRepository,
    @Inject(STUDIO_AVAILABILITY_REPOSITORY)
    private readonly availabilityRepository: IStudioAvailabilityRepository,
  ) {}

  async execute(input: UpsertStudioAvailabilityInput): Promise<StudioAvailability> {
    const studio = await this.studioRepository.findById(input.studioId);
    if (!studio) {
      throw new StudioNotFoundException(input.studioId);
    }

    const membership = await this.membershipRepository.findByUserAndStudio(
      input.requesterId,
      input.studioId,
    );
    if (!membership || membership.role !== StudioRole.FOUNDER) {
      throw new StudioAvailabilityForbiddenException();
    }

    for (const day of DAY_OF_WEEK_ORDER) {
      const daySchedule = input.schedule[day];
      if (daySchedule.enabled) {
        if (toMinutes(daySchedule.openTime) >= toMinutes(daySchedule.closeTime)) {
          throw new StudioAvailabilityInvalidScheduleException(day);
        }
      }
    }

    const existing = await this.availabilityRepository.findByStudio(input.studioId);
    const now = new Date();

    if (existing) {
      existing.schedule = input.schedule;
      existing.defaultBlockMin = input.defaultBlockMin;
      existing.updatedAt = now;
      return this.availabilityRepository.save(existing);
    }

    const availability = new StudioAvailability(
      crypto.randomUUID(),
      input.studioId,
      input.schedule,
      input.defaultBlockMin,
      now,
      now,
    );
    return this.availabilityRepository.save(availability);
  }
}
