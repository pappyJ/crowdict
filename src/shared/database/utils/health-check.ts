import { HealthStatusEnum } from '@common';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseHealthCheck {
  constructor(private readonly dataSource: DataSource) {}

  async check(): Promise<HealthStatusEnum> {
    const start = Date.now();
    try {
      await this.dataSource.query('SELECT 1');
      const duration = Date.now() - start;

      if (duration < 1000) return HealthStatusEnum.OPERATIONAL;
      else return HealthStatusEnum.DEGRADED;
    } catch {
      return HealthStatusEnum.DOWNTIME;
    }
  }
}
