export const HealthStatusEnum = {
  OPERATIONAL: 'OPERATIONAL',
  DEGRADED: 'DEGRADED',
  DOWNTIME: 'DOWNTIME',
} as const;

export type HealthStatusEnum = (typeof HealthStatusEnum)[keyof typeof HealthStatusEnum];
