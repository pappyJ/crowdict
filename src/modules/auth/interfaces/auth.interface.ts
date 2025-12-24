import { Result } from '@common';
import { User, DevicePlatform } from '@shared/database/entities';
import { TokenPair } from './session.interface';

export interface RegisterData {
  phone: string;
  password: string;
}

export interface LoginData {
  phone: string;
  password: string;
  deviceInfo?: DeviceInfo;
}

export interface DeviceInfo {
  deviceId: string;
  deviceName: string;
  platform: DevicePlatform;
  osVersion?: string;
  appVersion?: string;
  pushToken?: string;
}

export interface AuthResult {
  user: User;
  tokens: TokenPair;
}

export interface IAuthService {
  register(data: RegisterData): Promise<Result<{ message: string }>>;
  verifyRegistration(phone: string, otp: string): Promise<Result<AuthResult>>;
  resendOtp(phone: string): Promise<Result<{ message: string }>>;
  login(data: LoginData, sessionInfo?: { ipAddress?: string; userAgent?: string }): Promise<Result<AuthResult>>;
  logout(sessionId: string): Promise<Result<void>>;
  logoutAll(userId: string): Promise<Result<void>>;
}

export const AUTH_SERVICE = Symbol('AUTH_SERVICE');
