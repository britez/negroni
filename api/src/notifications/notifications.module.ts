import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
import { NotificationsProcessor } from './notifications.processor';
import { NOTIFICATION_QUEUE } from './notifications.constants';
import { AppConfig } from '../config/configuration';

@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: (config: ConfigService<AppConfig>) => {
        const redis = config.get('redis', { infer: true });
        return {
          connection: {
            url: redis?.url ?? 'redis://localhost:6379',
          },
        };
      },
      inject: [ConfigService],
    }),
    BullModule.registerQueue({ name: NOTIFICATION_QUEUE }),
  ],
  providers: [NotificationsService, NotificationsProcessor],
  exports: [NotificationsService],
})
export class NotificationsModule {}
