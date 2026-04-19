import { Module } from '@nestjs/common';
import { NotificationModule } from './notification/notification.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [RabbitMQModule, NotificationModule],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
