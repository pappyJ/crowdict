import { DomainEnum } from '@app/common';

// Define error code suffixes as a const object with clear categorization
export const DomainErrorCodeSuffix = {
  RESOURCE_NOT_FOUND: '004',
  RESOURCE_ALREADY_EXISTS: '005',
  UNAUTHENTICATED: '002',
  FORBIDDEN: '006',
  INSUFFICIENT_BALANCE: '007',
  BAD_REQUEST: '008',
  INTERNAL_SERVER_ERROR: '015',
  UNSUPPORTED: '011',
} as const;

// Define additional error codes with clear separation of concerns
export const SystemErrorCodeSuffix = {
  VALIDATION_FAILED: '001',
  RATE_LIMIT_EXCEEDED: '003',
  EXTERNAL_SERVICE_ERROR: '009',
  INFRASTRUCTURE_ERROR: '010',
  NOT_IMPLEMENTED: '012',
} as const;

// Merge both objects to create a complete error code set
export const ErrorCodeSuffix = {
  ...DomainErrorCodeSuffix,
  ...SystemErrorCodeSuffix,
} as const;

// Create type from the const object values
export type ErrorCodeSuffix = (typeof ErrorCodeSuffix)[keyof typeof ErrorCodeSuffix];

// Create type for error code keys
export type ErrorCodeSuffixKey = keyof typeof ErrorCodeSuffix;

// External service error subcodes with clear naming
export const ExternalServiceErrorSubCode = {
  GENERIC: '00',
  TIMEOUT: '01',
  UNAVAILABLE: '02',
  INVALID_RESPONSE: '03',
  AUTH_FAILED: '04',
  RATE_LIMIT: '05',
  CONTRACT_CHANGED: '06',
  INSUFFICIENT_BALANCE: '07',
} as const;

export type ExternalServiceErrorSubCode =
  (typeof ExternalServiceErrorSubCode)[keyof typeof ExternalServiceErrorSubCode];

// Domain enumeration
export const ErrorDomainEnum = {
  ...DomainEnum,
} as const;

export type ErrorDomainEnum = (typeof ErrorDomainEnum)[keyof typeof ErrorDomainEnum];

// System domain constant
export const SYSTEM_ERROR_DOMAIN = 'SYSTEM';
