import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
  SendInvitationPayload,
  SendAppointmentReminderPayload,
} from './notifications.constants';

@Processor(NOTIFICATION_QUEUE)
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.debug(`Processing job "${job.name}" [${job.id}]`);

    switch (job.name) {
      case NotificationJob.SEND_INVITATION:
        await this.handleSendInvitation(job.data as SendInvitationPayload);
        break;

      case NotificationJob.SEND_APPOINTMENT_REMINDER:
        await this.handleSendAppointmentReminder(
          job.data as SendAppointmentReminderPayload,
        );
        break;

      default:
        this.logger.warn(`Unknown job name: ${job.name}`);
    }
  }

  private async handleSendInvitation(
    payload: SendInvitationPayload,
  ): Promise<void> {
    // TODO: integrate Nodemailer / Resend in a follow-up task
    this.logger.log(
      `[STUB] Sending invitation to ${payload.recipientEmail} for studio "${payload.studioName}"`,
    );
  }

  private async handleSendAppointmentReminder(
    payload: SendAppointmentReminderPayload,
  ): Promise<void> {
    // TODO: integrate Nodemailer / Resend in a follow-up task
    this.logger.log(
      `[STUB] Sending appointment reminder to ${payload.clientEmail} for ${payload.scheduledAt.toISOString()}`,
    );
  }
}
