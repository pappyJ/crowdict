import { EnvironmentEnum } from '@app/common/enums';
import { Transform, Type, plainToInstance } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches, validateSync } from 'class-validator';
import { StringValue } from 'ms';
import { SystemErrorCodes, ValidationException } from '../errors';
import { ConfigKey, TConfig } from './config.enum';
import { IsTimeDuration } from './validators/is-time-duration.decorator';

export class ConfigSchema implements TConfig {
  // App
  @IsEnum(EnvironmentEnum)
  [ConfigKey.NODE_ENV]: EnvironmentEnum;

  @IsInt()
  @Type(() => Number)
  [ConfigKey.PORT]: number;

  @IsString()
  @IsNotEmpty()
  [ConfigKey.API_PREFIX]: string;

  @IsString()
  @IsNotEmpty()
  [ConfigKey.APP_URL]: string;

  // Database
  @IsString()
  @IsNotEmpty()
  @Matches(/^postgresql:\/\/.*$/, {
    message: 'DATABASE_URL must be a valid PostgreSQL connection string',
  })
  [ConfigKey.DB_URL]: string;

  @IsBoolean()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => {
    return JSON.parse(value) as boolean;
  })
  [ConfigKey.DB_SSL]: boolean;

  @IsBoolean()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => JSON.parse(value) as boolean)
  [ConfigKey.DB_SYNC]: boolean;

  @IsBoolean()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => JSON.parse(value) as boolean)
  [ConfigKey.DB_LOG]: boolean;

  // Cache
  @IsString()
  @IsOptional()
  [ConfigKey.CACHE_REDIS_HOST]?: string;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.CACHE_REDIS_PORT]?: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }: { value: string }) => JSON.parse(value) as boolean)
  [ConfigKey.CACHE_REDIS_TLS]?: boolean;

  @IsString()
  @IsOptional()
  [ConfigKey.CACHE_REDIS_PASSWORD]?: string;

  @IsString()
  @IsOptional()
  [ConfigKey.CACHE_PREFIX]?: string;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.CACHE_STAMPEDE_TIMEOUT_MS]?: number;

  // Queue
  @IsString()
  @IsNotEmpty()
  [ConfigKey.QUEUE_URL]: string;

  // JWT
  @IsString()
  @IsNotEmpty()
  [ConfigKey.JWT_SECRET]: string;

  @IsString()
  @IsNotEmpty()
  @IsTimeDuration({ message: 'JWT_EXPIRATION must be a valid time duration string' })
  [ConfigKey.JWT_EXPIRATION]: StringValue;

  @IsString()
  @IsNotEmpty()
  [ConfigKey.JWT_ALGO]: string;

  @IsString()
  @IsNotEmpty()
  [ConfigKey.JWT_PRIVATE_KEY_BASE64]: string;

  @IsInt()
  @Type(() => Number)
  [ConfigKey.JWT_ACCESS_TTL_MINUTES]: number;

  @IsInt()
  @Type(() => Number)
  [ConfigKey.JWT_REFRESH_TTL_DAYS]: number;

  // Bull Board Auth
  @IsString()
  @IsOptional()
  [ConfigKey.BULL_BOARD_USERNAME]?: string;

  @IsString()
  @IsOptional()
  [ConfigKey.BULL_BOARD_PASSWORD]?: string;

  // OTP
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.OTP_EXPIRY_MINUTES]?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.OTP_MAX_ATTEMPTS]?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.OTP_RESEND_COOLDOWN_SECONDS]?: number;

  // Account Security
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.ACCOUNT_LOCKOUT_THRESHOLD]?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  [ConfigKey.ACCOUNT_LOCKOUT_DURATION_MINUTES]?: number;
}

export function ConfigValidation(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(ConfigSchema, config);

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new ValidationException(SystemErrorCodes.VALIDATION_FAILED, errors.toString());
  }

  return validatedConfig;
}
