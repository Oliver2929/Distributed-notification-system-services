import { Controller, Get, Res } from '@nestjs/common';
import * as client from 'prom-client';
import type { Response } from 'express';
import { ApiTags } from '@nestjs/swagger';

const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });

@ApiTags('metrics')
@Controller('metrics')
export class MetricsController {
  @Get()
  async metrics(@Res() res: Response) {
    res.setHeader('Content-Type', registry.contentType);
    res.send(await registry.metrics());
  }
}
