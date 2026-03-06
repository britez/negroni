export const NOTIFICATION_QUEUE = 'notifications';

export const NotificationJob = {
  SEND_INVITATION: 'send-invitation',
  SEND_APPOINTMENT_REMINDER: 'send-appointment-reminder',
} as const;

export type NotificationJobType =
  (typeof NotificationJob)[keyof typeof NotificationJob];

export interface SendInvitationPayload {
  recipientEmail: string;
  inviteToken: string;
  studioName: string;
  inviterName: string;
}

export interface SendAppointmentReminderPayload {
  clientEmail: string;
  clientName: string;
  artistName: string;
  scheduledAt: Date;
  studioName: string;
}
