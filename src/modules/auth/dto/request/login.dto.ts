import { IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { DevicePlatform } from '@shared/database/entities';

export class DeviceInfoDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  deviceId: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  deviceName: string;

  @IsNotEmpty()
  @IsEnum(DevicePlatform)
  platform: DevicePlatform;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  osVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  appVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  pushToken?: string;
}

export class LoginDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+?[1-9]\d{6,14}$/, {
    message: 'Phone number must be a valid international format',
  })
  phone: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsOptional()
  deviceInfo?: DeviceInfoDto;
}
