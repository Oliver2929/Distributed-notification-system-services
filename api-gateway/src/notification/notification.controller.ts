import { Controller, Post, Body } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './notification.dto';

@Controller('/api/v1/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('/')
  async create(@Body() dto: CreateNotificationDto) {
    return this.notificationService.send_notification(dto);
  }
}
