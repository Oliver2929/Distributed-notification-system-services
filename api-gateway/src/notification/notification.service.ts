import {
  Injectable,
  Inject,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import Redis from 'ioredis';
import axios from 'axios';
import { CreateNotificationDto, NotificationType } from './notification.dto';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @Inject('NOTIFICATION_RMQ')
    private readonly rmqClient: ClientProxy,

    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
  ) {}

  async send_notification(payload: CreateNotificationDto) {
    const idempotency_key = payload.request_id;

    if (await this.redis.get(`notification:${idempotency_key}`)) {
      this.logger.warn(`Duplicate notification ignored: ${idempotency_key}`);
      return {
        success: true,
        message: 'Duplicate request ignored',
        meta: this.empty_meta(),
      };
    }

    const user_service_url = process.env.USER_SERVICE_URL;
    if (!user_service_url) {
      throw new Error('USER_SERVICE_URL not set');
    }

    const userResponse = await axios.get(
      `${user_service_url}/api/v1/users/${payload.user_id}`,
    );

    const user = userResponse.data;
    if (!user) throw new BadRequestException('User not found');

    if (
      payload.notification_type === NotificationType.email &&
      !user.preferences?.email
    ) {
      throw new BadRequestException('Email notifications disabled');
    }

    if (
      payload.notification_type === NotificationType.push &&
      !user.preferences?.push
    ) {
      throw new BadRequestException('Push notifications disabled');
    }

    const pattern =
      payload.notification_type === NotificationType.email ? 'email' : 'push';

    this.logger.log(`Publishing ${pattern} notification`);

    this.rmqClient.emit(pattern, payload);

    await this.redis.set(`notification:${idempotency_key}`, '1', 'EX', 3600);

    return {
      success: true,
      message: 'Notification queued successfully',
      data: {
        request_id: idempotency_key,
        status: 'pending',
      },
      meta: this.empty_meta(),
    };
  }

  private empty_meta() {
    return {
      total: 0,
      limit: 0,
      page: 0,
      total_pages: 0,
      has_next: false,
      has_previous: false,
    };
  }
}
