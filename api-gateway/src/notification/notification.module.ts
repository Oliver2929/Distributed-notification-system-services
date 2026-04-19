import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { RabbitMQModule } from '../rabbitmq/rabbitmq.module';
import { RedisProvider } from '../redis/redis.provider';

@Module({
  imports: [RabbitMQModule],
  controllers: [NotificationController],
  providers: [NotificationService, RedisProvider],
})
export class NotificationModule {}
