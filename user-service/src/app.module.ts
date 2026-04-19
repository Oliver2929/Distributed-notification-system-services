import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [DatabaseModule, UserModule],
  controllers: [HealthController],
})
export class AppModule {}
