import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';

@ApiTags('health')
@Controller('health')
export class HealthController {
  private redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  });

  constructor(private configService: ConfigService) {}

  @Get()
  async health() {
    const meta: any = { db: false, redis: false };

    meta.db = !!process.env.POSTGRES_HOST;

    try {
      await this.redisClient.connect();
      const pong = await this.redisClient.ping();
      meta.redis = pong === 'PONG' || pong === 'OK';
      await this.redisClient.disconnect();
    } catch {
      meta.redis = false;
    }

    const success = meta.db && meta.redis;
    return {
      success,
      message: success ? 'ok' : 'degraded',
      meta,
    };
  }
}
