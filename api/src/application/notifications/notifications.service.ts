import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
  SendInvitationPayload,
  SendAppointmentReminderPayload,
} from './notifications.constants';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationsQueue: Queue,
  ) {}

  async sendInvitation(payload: SendInvitationPayload): Promise<void> {
    await this.notificationsQueue.add(NotificationJob.SEND_INVITATION, payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  }

  async sendAppointmentReminder(
    payload: SendAppointmentReminderPayload,
  ): Promise<void> {
    await this.notificationsQueue.add(
      NotificationJob.SEND_APPOINTMENT_REMINDER,
      payload,
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }
}
