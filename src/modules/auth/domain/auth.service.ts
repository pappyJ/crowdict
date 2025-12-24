import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ERR, OK, Result } from '@common';
import { OtpPurpose, UserStatus } from '@shared/database/entities';
import { DomainException } from '@errors';
import { AuthErrorCodes } from '@errors/error-codes';
import { ConfigService } from '@config';
import { ConfigKey } from '@config/config.enum';
import { IUserService, USER_SERVICE } from '@modules/user';
import {
  AuthResult,
  DeviceInfo,
  IAuthService,
  IDeviceRepository,
  IOtpService,
  ISessionService,
  LoginData,
  OTP_SERVICE,
  RegisterData,
  SESSION_SERVICE,
  DEVICE_REPOSITORY,
} from '../interfaces';

@Injectable()
export class AuthService implements IAuthService {
  private readonly lockoutThreshold: number;
  private readonly lockoutDurationMinutes: number;

  constructor(
    @Inject(forwardRef(() => USER_SERVICE))
    private readonly userService: IUserService,
    @Inject(OTP_SERVICE)
    private readonly otpService: IOtpService,
    @Inject(SESSION_SERVICE)
    private readonly sessionService: ISessionService,
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: IDeviceRepository,
    private readonly configService: ConfigService,
  ) {
    this.lockoutThreshold = this.configService.getOrDefault(ConfigKey.ACCOUNT_LOCKOUT_THRESHOLD, 5) ?? 5;
    this.lockoutDurationMinutes = this.configService.getOrDefault(ConfigKey.ACCOUNT_LOCKOUT_DURATION_MINUTES, 30) ?? 30;
  }

  async register(data: RegisterData): Promise<Result<{ message: string }>> {
    // Check if phone already exists
    const existingResult = await this.userService.findByPhone(data.phone);
    if (existingResult.ok) {
      const existingUser = existingResult.value;
      if (existingUser.status !== UserStatus.PENDING_VERIFICATION) {
        return ERR(
          new DomainException(AuthErrorCodes.RESOURCE_ALREADY_EXISTS, 'Phone number already registered'),
        );
      }
      // User exists but not verified - resend OTP
      const otpResult = await this.otpService.generate(data.phone, OtpPurpose.REGISTRATION);
      if (!otpResult.ok) return otpResult;
      return OK({ message: 'OTP sent to your phone number' });
    }

    // Hash password and create user
    const passwordHash = await this.userService.hashPassword(data.password);
    const createResult = await this.userService.create({
      phone: data.phone,
      passwordHash,
      status: UserStatus.PENDING_VERIFICATION,
    });

    if (!createResult.ok) return createResult;

    // Generate OTP
    const otpResult = await this.otpService.generate(data.phone, OtpPurpose.REGISTRATION);
    if (!otpResult.ok) return otpResult;

    return OK({ message: 'OTP sent to your phone number' });
  }

  async verifyRegistration(phone: string, otp: string): Promise<Result<AuthResult>> {
    // Verify OTP
    const otpResult = await this.otpService.verify(phone, otp, OtpPurpose.REGISTRATION);
    if (!otpResult.ok) return otpResult;

    // Get user and activate
    const userResult = await this.userService.findByPhone(phone);
    if (!userResult.ok) return userResult;

    const user = userResult.value;
    if (user.status !== UserStatus.PENDING_VERIFICATION) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'User is already verified'),
      );
    }

    // Activate user
    const activateResult = await this.userService.updateStatus(user.id, UserStatus.ACTIVE);
    if (!activateResult.ok) return activateResult;

    // Create session
    const sessionResult = await this.sessionService.createSession(user.id);
    if (!sessionResult.ok) return sessionResult;

    const updatedUser = activateResult.value;
    updatedUser.phoneVerified = true;

    return OK({
      user: updatedUser,
      tokens: sessionResult.value.tokens,
    });
  }

  async resendOtp(phone: string): Promise<Result<{ message: string }>> {
    // Check if user exists and is pending verification
    const userResult = await this.userService.findByPhone(phone);
    if (!userResult.ok) return userResult;

    const user = userResult.value;
    if (user.status !== UserStatus.PENDING_VERIFICATION) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'User is already verified'),
      );
    }

    const otpResult = await this.otpService.resend(phone, OtpPurpose.REGISTRATION);
    if (!otpResult.ok) return otpResult;

    return OK({ message: 'OTP resent to your phone number' });
  }

  async login(
    data: LoginData,
    sessionInfo?: { ipAddress?: string; userAgent?: string },
  ): Promise<Result<AuthResult>> {
    // Find user
    const userResult = await this.userService.findByPhone(data.phone);
    if (!userResult.ok) {
      return ERR(
        new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Invalid phone or password'),
      );
    }

    const user = userResult.value;

    // Check account status
    if (user.status === UserStatus.PENDING_VERIFICATION) {
      return ERR(
        new DomainException(AuthErrorCodes.FORBIDDEN, 'Please verify your phone number first'),
      );
    }

    if (user.status === UserStatus.SUSPENDED) {
      return ERR(
        new DomainException(AuthErrorCodes.FORBIDDEN, 'Your account has been suspended'),
      );
    }

    if (user.status === UserStatus.DEACTIVATED) {
      return ERR(
        new DomainException(AuthErrorCodes.FORBIDDEN, 'Your account has been deactivated'),
      );
    }

    // Check lockout
    if (user.lockoutUntil && new Date() < user.lockoutUntil) {
      return ERR(
        new DomainException(AuthErrorCodes.FORBIDDEN, 'Account is temporarily locked. Please try again later'),
      );
    }

    // Clear expired lockout
    if (user.lockoutUntil && new Date() >= user.lockoutUntil) {
      await this.userService.clearLockout(user.id);
    }

    // Verify password
    const isValidPassword = await this.userService.verifyPassword(data.password, user.passwordHash);
    if (!isValidPassword) {
      // Increment failed attempts
      await this.userService.incrementFailedLoginAttempts(user.id);

      // Check if we need to lock the account
      if (user.failedLoginAttempts + 1 >= this.lockoutThreshold) {
        const lockoutUntil = new Date();
        lockoutUntil.setMinutes(lockoutUntil.getMinutes() + this.lockoutDurationMinutes);
        await this.userService.setLockout(user.id, lockoutUntil);
      }

      return ERR(
        new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Invalid phone or password'),
      );
    }

    // Reset failed attempts and update last login
    await this.userService.resetFailedLoginAttempts(user.id);
    await this.userService.updateLastLogin(user.id);

    // Handle device registration if provided
    let deviceId: string | undefined;
    if (data.deviceInfo) {
      const device = await this.registerOrUpdateDevice(user.id, data.deviceInfo);
      deviceId = device.id;
    }

    // Create session
    const sessionResult = await this.sessionService.createSession(user.id, deviceId, sessionInfo);
    if (!sessionResult.ok) return sessionResult;

    return OK({
      user,
      tokens: sessionResult.value.tokens,
    });
  }

  async logout(sessionId: string): Promise<Result<void>> {
    return this.sessionService.revokeSession(sessionId);
  }

  async logoutAll(userId: string): Promise<Result<void>> {
    return this.sessionService.revokeAllSessions(userId);
  }

  private async registerOrUpdateDevice(userId: string, deviceInfo: DeviceInfo) {
    const existingDevice = await this.deviceRepository.findByDeviceId(deviceInfo.deviceId);

    if (existingDevice) {
      return this.deviceRepository.update(existingDevice.id, {
        userId,
        deviceName: deviceInfo.deviceName,
        platform: deviceInfo.platform,
        osVersion: deviceInfo.osVersion,
        appVersion: deviceInfo.appVersion,
        pushToken: deviceInfo.pushToken,
        lastActiveAt: new Date(),
        isActive: true,
      });
    }

    return this.deviceRepository.create({
      userId,
      deviceId: deviceInfo.deviceId,
      deviceName: deviceInfo.deviceName,
      platform: deviceInfo.platform,
      osVersion: deviceInfo.osVersion,
      appVersion: deviceInfo.appVersion,
      pushToken: deviceInfo.pushToken,
      lastActiveAt: new Date(),
      isActive: true,
    });
  }
}
