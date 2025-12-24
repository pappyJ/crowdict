import type { StringValue } from 'ms';

export const ConfigKey = {
  // App
  NODE_ENV: 'NODE_ENV',
  PORT: 'PORT',
  API_PREFIX: 'API_PREFIX',
  APP_URL: 'APP_URL',

  // Database
  DB_URL: 'DB_URL',
  DB_SSL: 'DB_SSL',
  DB_SYNC: 'DB_SYNC',
  DB_LOG: 'DB_LOG',

  // Cache
  CACHE_REDIS_HOST: 'CACHE_REDIS_HOST',
  CACHE_REDIS_PORT: 'CACHE_REDIS_PORT',
  CACHE_REDIS_TLS: 'CACHE_REDIS_TLS',
  CACHE_REDIS_PASSWORD: 'CACHE_REDIS_PASSWORD',
  CACHE_PREFIX: 'CACHE_PREFIX',
  CACHE_STAMPEDE_TIMEOUT_MS: 'CACHE_STAMPEDE_TIMEOUT_MS',

  // Queue
  QUEUE_URL: 'QUEUE_URL',

  // JWT
  JWT_SECRET: 'JWT_SECRET',
  JWT_EXPIRATION: 'JWT_EXPIRATION',
  JWT_ALGO: 'JWT_ALGO',
  JWT_PRIVATE_KEY_BASE64: 'JWT_PRIVATE_KEY_BASE64',
  JWT_ACCESS_TTL_MINUTES: 'JWT_ACCESS_TTL_MINUTES',
  JWT_REFRESH_TTL_DAYS: 'JWT_REFRESH_TTL_DAYS',

  // Bull Board Auth
  BULL_BOARD_USERNAME: 'BULL_BOARD_USERNAME',
  BULL_BOARD_PASSWORD: 'BULL_BOARD_PASSWORD',

  // OTP
  OTP_EXPIRY_MINUTES: 'OTP_EXPIRY_MINUTES',
  OTP_MAX_ATTEMPTS: 'OTP_MAX_ATTEMPTS',
  OTP_RESEND_COOLDOWN_SECONDS: 'OTP_RESEND_COOLDOWN_SECONDS',

  // Account Security
  ACCOUNT_LOCKOUT_THRESHOLD: 'ACCOUNT_LOCKOUT_THRESHOLD',
  ACCOUNT_LOCKOUT_DURATION_MINUTES: 'ACCOUNT_LOCKOUT_DURATION_MINUTES',
} as const;

export type ConfigKey = (typeof ConfigKey)[keyof typeof ConfigKey];

interface IConfig {
  // App
  [ConfigKey.NODE_ENV]: string;
  [ConfigKey.PORT]: number;
  [ConfigKey.API_PREFIX]: string;
  [ConfigKey.APP_URL]: string;

  // Database
  [ConfigKey.DB_URL]: string;
  [ConfigKey.DB_SSL]: boolean;
  [ConfigKey.DB_SYNC]: boolean;
  [ConfigKey.DB_LOG]: boolean;

  // Cache
  [ConfigKey.CACHE_REDIS_HOST]?: string;
  [ConfigKey.CACHE_REDIS_PORT]?: number;
  [ConfigKey.CACHE_REDIS_TLS]?: boolean;
  [ConfigKey.CACHE_REDIS_PASSWORD]?: string;
  [ConfigKey.CACHE_PREFIX]?: string;
  [ConfigKey.CACHE_STAMPEDE_TIMEOUT_MS]?: number;

  // Queue
  [ConfigKey.QUEUE_URL]: string;

  // JWT
  [ConfigKey.JWT_SECRET]: string;
  [ConfigKey.JWT_EXPIRATION]: StringValue;
  [ConfigKey.JWT_ALGO]: string;
  [ConfigKey.JWT_PRIVATE_KEY_BASE64]: string;
  [ConfigKey.JWT_ACCESS_TTL_MINUTES]: number;
  [ConfigKey.JWT_REFRESH_TTL_DAYS]: number;

  // Bull Board Auth
  [ConfigKey.BULL_BOARD_USERNAME]?: string;
  [ConfigKey.BULL_BOARD_PASSWORD]?: string;

  // OTP
  [ConfigKey.OTP_EXPIRY_MINUTES]?: number;
  [ConfigKey.OTP_MAX_ATTEMPTS]?: number;
  [ConfigKey.OTP_RESEND_COOLDOWN_SECONDS]?: number;

  // Account Security
  [ConfigKey.ACCOUNT_LOCKOUT_THRESHOLD]?: number;
  [ConfigKey.ACCOUNT_LOCKOUT_DURATION_MINUTES]?: number;
}

// Define which keys are optional
type OptionalConfigKeys = {
  [K in keyof IConfig]-?: undefined extends IConfig[K] ? K : never;
}[keyof IConfig];

// Define which keys are required (all except optional ones)
type RequiredConfigKeys = Exclude<ConfigKey, OptionalConfigKeys>;

// This type ensures all ConfigKey enum values are implemented with proper optionality
export type TConfig = {
  [K in RequiredConfigKeys]: IConfig[K];
} & {
  [K in OptionalConfigKeys]?: IConfig[K];
};
