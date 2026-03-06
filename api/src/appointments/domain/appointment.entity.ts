import { DomainEntity } from '@/common/domain';
import { BadRequestException } from '@nestjs/common';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

const VALID_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export class Appointment extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public artistId: string,
    public clientId: string,
    public scheduledAt: Date,
    public durationMin: number,
    public status: AppointmentStatus,
    public depositAmount: number | undefined,
    public totalAmount: number | undefined,
    public notes: string | undefined,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }

  transition(next: AppointmentStatus): void {
    const allowed = VALID_TRANSITIONS[this.status];
    if (!allowed.includes(next)) {
      throw new BadRequestException(
        `Cannot transition appointment from "${this.status}" to "${next}"`,
      );
    }
    this.status = next;
    this.updatedAt = new Date();
  }
}
