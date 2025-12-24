import {
  ErrorCodeSuffix,
  ErrorCodeSuffixKey,
  ErrorDomainEnum,
  SYSTEM_ERROR_DOMAIN,
} from './error-codes.enum';

// Define a type to enforce keys match ErrorCodeSuffixKey
type ErrorSuffixRecord = Record<ErrorCodeSuffixKey, ErrorCodeSuffix>;

// Define the base error suffixes
const BASE_ERROR_SUFFIXES = {
  VALIDATION_FAILED: ErrorCodeSuffix.VALIDATION_FAILED,
  RESOURCE_NOT_FOUND: ErrorCodeSuffix.RESOURCE_NOT_FOUND,
  RESOURCE_ALREADY_EXISTS: ErrorCodeSuffix.RESOURCE_ALREADY_EXISTS,
  BAD_REQUEST: ErrorCodeSuffix.BAD_REQUEST,
  FORBIDDEN: ErrorCodeSuffix.FORBIDDEN,
  RATE_LIMIT_EXCEEDED: ErrorCodeSuffix.RATE_LIMIT_EXCEEDED,
  INTERNAL_SERVER_ERROR: ErrorCodeSuffix.INTERNAL_SERVER_ERROR,
  UNSUPPORTED: ErrorCodeSuffix.UNSUPPORTED,
} as const satisfies Partial<ErrorSuffixRecord>;

const EXTENDED_ERROR_SUFFIXES = {
  ...BASE_ERROR_SUFFIXES,
  INSUFFICIENT_BALANCE: ErrorCodeSuffix.INSUFFICIENT_BALANCE,
  EXTERNAL_SERVICE_ERROR: ErrorCodeSuffix.EXTERNAL_SERVICE_ERROR,
} as const satisfies Partial<ErrorSuffixRecord>;

// Map domains to their specific error codes
const DOMAIN_ERROR_CODES = {
  [ErrorDomainEnum.AUTH]: { ...BASE_ERROR_SUFFIXES, UNAUTHENTICATED: ErrorCodeSuffix.UNAUTHENTICATED },
  [ErrorDomainEnum.USER]: {
    ...BASE_ERROR_SUFFIXES,
    EXTERNAL_SERVICE_ERROR: ErrorCodeSuffix.EXTERNAL_SERVICE_ERROR,
  },
  [ErrorDomainEnum.WALLET]: EXTENDED_ERROR_SUFFIXES,
  [ErrorDomainEnum.TRANSACTION]: EXTENDED_ERROR_SUFFIXES,
  [ErrorDomainEnum.CERTIFICATE]: EXTENDED_ERROR_SUFFIXES,
  [ErrorDomainEnum.SYNC]: EXTENDED_ERROR_SUFFIXES,
  [SYSTEM_ERROR_DOMAIN]: {
    VALIDATION_FAILED: ErrorCodeSuffix.VALIDATION_FAILED,
    INTERNAL_SERVER_ERROR: ErrorCodeSuffix.INTERNAL_SERVER_ERROR,
    INFRASTRUCTURE_ERROR: ErrorCodeSuffix.INFRASTRUCTURE_ERROR,
    EXTERNAL_SERVICE_ERROR: ErrorCodeSuffix.EXTERNAL_SERVICE_ERROR,
    RATE_LIMIT_EXCEEDED: ErrorCodeSuffix.RATE_LIMIT_EXCEEDED,
    RESOURCE_NOT_FOUND: ErrorCodeSuffix.RESOURCE_NOT_FOUND,
    INSUFFICIENT_BALANCE: ErrorCodeSuffix.INSUFFICIENT_BALANCE,
    NOT_IMPLEMENTED: ErrorCodeSuffix.NOT_IMPLEMENTED,
  },
} as const satisfies Record<ErrorDomainEnum | typeof SYSTEM_ERROR_DOMAIN, Partial<ErrorSuffixRecord>>;

// Create domain-specific error code types
type DomainErrorCodesType<T extends ErrorDomainEnum | typeof SYSTEM_ERROR_DOMAIN> = {
  [K in keyof (typeof DOMAIN_ERROR_CODES)[T]]: `${T}_${(typeof DOMAIN_ERROR_CODES)[T][K] extends string ? (typeof DOMAIN_ERROR_CODES)[T][K] : never}`;
};

// Function to create domain-specific error codes
function createDomainErrorCodes<T extends ErrorDomainEnum | typeof SYSTEM_ERROR_DOMAIN>(
  domain: T,
): DomainErrorCodesType<T> {
  const result = {} as DomainErrorCodesType<T>;
  const suffixes = DOMAIN_ERROR_CODES[domain];

  Object.entries(suffixes).forEach(([key, value]) => {
    result[key as keyof typeof suffixes] = `${domain}_${value}` as DomainErrorCodesType<T>[keyof typeof suffixes];
  });

  return result;
}

// Export domain-specific error code objects
export const AuthErrorCodes = createDomainErrorCodes(ErrorDomainEnum.AUTH);
export const UserErrorCodes = createDomainErrorCodes(ErrorDomainEnum.USER);
export const WalletErrorCodes = createDomainErrorCodes(ErrorDomainEnum.WALLET);
export const TransactionErrorCodes = createDomainErrorCodes(ErrorDomainEnum.TRANSACTION);
export const CertificateErrorCodes = createDomainErrorCodes(ErrorDomainEnum.CERTIFICATE);
export const SyncErrorCodes = createDomainErrorCodes(ErrorDomainEnum.SYNC);
export const SystemErrorCodes = createDomainErrorCodes(SYSTEM_ERROR_DOMAIN);

// This type will extract the union of error code values from a domain's error codes object
export type GetErrorCodeType<T> = T extends Record<string, infer V> ? V : never;

// Helper type to get values of an object
type ValueOf<T> = T[keyof T];

// Get all error codes with a specific suffix across domains
export type GetErrorCodesBySuffix<Suffix extends ErrorCodeSuffix> = {
  [D in ErrorDomainEnum | typeof SYSTEM_ERROR_DOMAIN]: D extends ErrorDomainEnum | typeof SYSTEM_ERROR_DOMAIN
    ? Suffix extends ValueOf<(typeof DOMAIN_ERROR_CODES)[D]>
      ? `${D}_${Suffix}`
      : never
    : never;
}[ErrorDomainEnum | typeof SYSTEM_ERROR_DOMAIN];

// Create a union type of all valid error codes
export type DomainErrorCode = {
  [D in ErrorDomainEnum]: DomainErrorCodesType<D>[keyof DomainErrorCodesType<D>];
}[ErrorDomainEnum];

// Union of all error codes from all domains and system errors
export type AllErrorCodes = DomainErrorCode | GetErrorCodeType<typeof SystemErrorCodes>;

// HTTP status map
export const HTTP_STATUS_MAP: Record<ErrorCodeSuffix, number> = {
  [ErrorCodeSuffix.VALIDATION_FAILED]: 422,
  [ErrorCodeSuffix.RESOURCE_NOT_FOUND]: 404,
  [ErrorCodeSuffix.RESOURCE_ALREADY_EXISTS]: 409,
  [ErrorCodeSuffix.UNAUTHENTICATED]: 401,
  [ErrorCodeSuffix.FORBIDDEN]: 403,
  [ErrorCodeSuffix.BAD_REQUEST]: 400,
  [ErrorCodeSuffix.INSUFFICIENT_BALANCE]: 402,
  [ErrorCodeSuffix.EXTERNAL_SERVICE_ERROR]: 502,
  [ErrorCodeSuffix.RATE_LIMIT_EXCEEDED]: 429,
  [ErrorCodeSuffix.INTERNAL_SERVER_ERROR]: 500,
  [ErrorCodeSuffix.INFRASTRUCTURE_ERROR]: 500,
  [ErrorCodeSuffix.NOT_IMPLEMENTED]: 501,
  [ErrorCodeSuffix.UNSUPPORTED]: 400,
} as const;
