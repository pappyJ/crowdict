import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { IHealthService } from './interfaces/health.interface';

@Module({
  providers: [
    {
      provide: IHealthService,
      useClass: HealthService,
    },
  ],
  controllers: [HealthController],
  exports: [IHealthService],
})
export class HealthModule {}
