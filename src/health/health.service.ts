import { Injectable } from '@nestjs/common';
import { DatabaseHealthCheck } from '@shared/database';
import { IHealthService } from './interfaces/health.interface';

@Injectable()
export class HealthService implements IHealthService {
  constructor(private readonly dbHealthCheck: DatabaseHealthCheck) {}

  async status() {
    const dbHealth = await this.dbHealthCheck.check();

    return {
      db: dbHealth,
    };
  }
}
