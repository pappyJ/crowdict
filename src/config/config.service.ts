/* eslint-disable @typescript-eslint/no-unsafe-return */
import { SystemErrorCodes, ValidationException } from '@errors';
import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { ConfigKey, TConfig } from './config.enum';

@Injectable()
export class ConfigService {
  constructor(private configService: NestConfigService) {}

  get<K extends ConfigKey>(key: K): TConfig[K] {
    const value = this.configService.get<TConfig[K]>(key);
    if (value === undefined) {
      throw new ValidationException(
        SystemErrorCodes.VALIDATION_FAILED,
        `Configuration key "${key}" is required but was not provided`,
      );
    }
    return value;
  }

  getOrDefault<K extends ConfigKey>(key: K, defaultValue: TConfig[K]): TConfig[K] {
    return this.configService.get<TConfig[K]>(key) ?? defaultValue;
  }
}
