import { Module, Injectable, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RabbitPublisherService implements OnModuleDestroy {
  private conn: amqp.Connection;
  private ch: amqp.Channel;
  private exchange = 'notifications.direct';

  constructor(private configService: ConfigService) {
    this.init().catch((e) => console.warn('Rabbit init failed:', e.message));
  }

  private async init() {
    const url =
      this.configService.get<string>('rabbitmq_url') ||
      process.env.RABBITMQ_URL;
    if (!url) throw new Error('RABBITMQ_URL not defined for publisher');
    this.conn = await amqp.connect(url);
    this.ch = await this.conn.createChannel();
    await this.ch.assertExchange(this.exchange, 'direct', { durable: true });
  }

  async publish_template_created(payload: any) {
    const routingKey = 'template.created';
    const buf = Buffer.from(JSON.stringify(payload));
    this.ch.publish(this.exchange, routingKey, buf, { persistent: true });
  }

  async publish_template_updated(payload: any) {
    const routingKey = 'template.updated';
    const buf = Buffer.from(JSON.stringify(payload));
    this.ch.publish(this.exchange, routingKey, buf, { persistent: true });
  }

  async onModuleDestroy() {
    try {
      await this.ch?.close();
      await this.conn?.close();
    } catch {}
  }
}

@Module({
  providers: [RabbitPublisherService],
  exports: [RabbitPublisherService],
})
export class RabbitPublisherModule {}
