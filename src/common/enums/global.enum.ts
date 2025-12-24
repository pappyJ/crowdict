// User enums
export const UserRoleEnum = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  SUPPORT: 'SUPPORT',
} as const;

export type UserRoleEnum = (typeof UserRoleEnum)[keyof typeof UserRoleEnum];

// User status enums
export const UserStatusEnum = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  BANNED: 'BANNED',
} as const;

export type UserStatusEnum = (typeof UserStatusEnum)[keyof typeof UserStatusEnum];

// Audit log enums
export const AuditActionEnum = {
  ACCOUNT_CREATED: 'ACCOUNT_CREATED',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  TRANSACTION_INITIATED: 'TRANSACTION_INITIATED',
  TRANSACTION_COMPLETED: 'TRANSACTION_COMPLETED',
  CERTIFICATE_GENERATED: 'CERTIFICATE_GENERATED',
  CERTIFICATE_VERIFIED: 'CERTIFICATE_VERIFIED',
  PROFILE_UPDATED: 'PROFILE_UPDATED',
} as const;

export type AuditActionEnum = (typeof AuditActionEnum)[keyof typeof AuditActionEnum];

export const AuditResultEnum = {
  SUCCESS: 'SUCCESS',
  FAILURE: 'FAILURE',
  PENDING: 'PENDING',
} as const;

export type AuditResultEnum = (typeof AuditResultEnum)[keyof typeof AuditResultEnum];

// Environment enums
export const EnvironmentEnum = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test',
  STAGING: 'staging',
} as const;

export type EnvironmentEnum = (typeof EnvironmentEnum)[keyof typeof EnvironmentEnum];
