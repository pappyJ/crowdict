import { HealthStatusEnum } from '@app/common';

export abstract class IHealthService {
  abstract status(): Promise<Record<string, HealthStatusEnum | Record<string, HealthStatusEnum>>>;
}
