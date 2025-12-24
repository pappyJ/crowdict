import { forwardRef, Inject, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { ERR, OK, Result } from '@common';
import { OtpPurpose, User, UserStatus } from '@shared/database/entities';
import { DomainException } from '@errors';
import { UserErrorCodes } from '@errors/error-codes';
import { IOtpService, OTP_SERVICE } from '@modules/auth/interfaces';
import {
  CreateUserData,
  IUserRepository,
  IUserService,
  UpdateProfileData,
  USER_REPOSITORY,
} from '../interfaces';

@Injectable()
export class UserService implements IUserService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(forwardRef(() => OTP_SERVICE))
    private readonly otpService: IOtpService,
  ) {}

  async findById(id: string): Promise<Result<User>> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      return ERR(
        new DomainException(UserErrorCodes.RESOURCE_NOT_FOUND, 'User not found'),
      );
    }
    return OK(user);
  }

  async findByPhone(phone: string): Promise<Result<User>> {
    const user = await this.userRepository.findByPhone(phone);
    if (!user) {
      return ERR(
        new DomainException(UserErrorCodes.RESOURCE_NOT_FOUND, 'User not found'),
      );
    }
    return OK(user);
  }

  async create(data: CreateUserData): Promise<Result<User>> {
    const existingUser = await this.userRepository.findByPhone(data.phone);
    if (existingUser) {
      return ERR(
        new DomainException(
          UserErrorCodes.RESOURCE_ALREADY_EXISTS,
          'Phone number already registered',
        ),
      );
    }

    const user = await this.userRepository.create({
      phone: data.phone,
      passwordHash: data.passwordHash,
      status: data.status || UserStatus.PENDING_VERIFICATION,
      phoneVerified: false,
      emailVerified: false,
      failedLoginAttempts: 0,
    });

    return OK(user);
  }

  async updateProfile(userId: string, data: UpdateProfileData): Promise<Result<User>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    // Check username uniqueness if being updated
    if (data.username) {
      const exists = await this.userRepository.existsByUsername(data.username, userId);
      if (exists) {
        return ERR(
          new DomainException(
            UserErrorCodes.RESOURCE_ALREADY_EXISTS,
            'Username already in use',
          ),
        );
      }
    }

    const updatedUser = await this.userRepository.update(userId, data);
    return OK(updatedUser);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<Result<void>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    const user = userResult.value;
    const isValid = await this.verifyPassword(currentPassword, user.passwordHash);
    if (!isValid) {
      return ERR(
        new DomainException(UserErrorCodes.BAD_REQUEST, 'Current password is incorrect'),
      );
    }

    const newHash = await this.hashPassword(newPassword);
    await this.userRepository.update(userId, { passwordHash: newHash });

    return OK(undefined);
  }

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  async updateStatus(userId: string, status: UserStatus): Promise<Result<User>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    const updatedUser = await this.userRepository.update(userId, { status });
    return OK(updatedUser);
  }

  async incrementFailedLoginAttempts(userId: string): Promise<Result<User>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    const user = userResult.value;
    const updatedUser = await this.userRepository.update(userId, {
      failedLoginAttempts: user.failedLoginAttempts + 1,
    });

    return OK(updatedUser);
  }

  async resetFailedLoginAttempts(userId: string): Promise<Result<User>> {
    const updatedUser = await this.userRepository.update(userId, {
      failedLoginAttempts: 0,
    });
    return OK(updatedUser);
  }

  async updateLastLogin(userId: string): Promise<Result<User>> {
    const updatedUser = await this.userRepository.update(userId, {
      lastLoginAt: new Date(),
    });
    return OK(updatedUser);
  }

  async setLockout(userId: string, until: Date): Promise<Result<User>> {
    const updatedUser = await this.userRepository.update(userId, {
      lockoutUntil: until,
    });
    return OK(updatedUser);
  }

  async clearLockout(userId: string): Promise<Result<User>> {
    const updatedUser = await this.userRepository.update(userId, {
      lockoutUntil: undefined,
      failedLoginAttempts: 0,
    });
    return OK(updatedUser);
  }

  // Availability checks
  async isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean> {
    const exists = await this.userRepository.existsByUsername(username, excludeUserId);
    return !exists;
  }

  async isEmailAvailable(email: string, excludeUserId?: string): Promise<boolean> {
    const exists = await this.userRepository.existsByEmail(email, excludeUserId);
    return !exists;
  }

  async isPhoneAvailable(phone: string, excludeUserId?: string): Promise<boolean> {
    const exists = await this.userRepository.existsByPhone(phone, excludeUserId);
    return !exists;
  }

  // Email change flow
  async initiateEmailChange(userId: string, newEmail: string): Promise<Result<{ message: string }>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    // Check if email is already in use
    const emailExists = await this.userRepository.existsByEmail(newEmail, userId);
    if (emailExists) {
      return ERR(
        new DomainException(UserErrorCodes.RESOURCE_ALREADY_EXISTS, 'Email already in use'),
      );
    }

    // Store pending email
    await this.userRepository.update(userId, { pendingEmail: newEmail });

    // Generate OTP and send to new email
    const otpResult = await this.otpService.generateForEmail(newEmail, OtpPurpose.EMAIL_CHANGE);
    if (!otpResult.ok) {
      return otpResult;
    }

    return OK({ message: 'Verification code sent to your new email address' });
  }

  async verifyEmailChange(userId: string, otp: string): Promise<Result<User>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    const user = userResult.value;
    if (!user.pendingEmail) {
      return ERR(
        new DomainException(UserErrorCodes.BAD_REQUEST, 'No pending email change request'),
      );
    }

    // Verify OTP
    const otpResult = await this.otpService.verifyByEmail(
      user.pendingEmail,
      otp,
      OtpPurpose.EMAIL_CHANGE,
    );
    if (!otpResult.ok) {
      return otpResult;
    }

    // Apply email change
    const updatedUser = await this.userRepository.update(userId, {
      email: user.pendingEmail,
      emailVerified: true,
      pendingEmail: undefined,
    });

    return OK(updatedUser);
  }

  // Phone change flow
  async initiatePhoneChange(userId: string, newPhone: string): Promise<Result<{ message: string }>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    // Check if phone is already in use
    const phoneExists = await this.userRepository.existsByPhone(newPhone, userId);
    if (phoneExists) {
      return ERR(
        new DomainException(UserErrorCodes.RESOURCE_ALREADY_EXISTS, 'Phone number already in use'),
      );
    }

    // Store pending phone
    await this.userRepository.update(userId, { pendingPhone: newPhone });

    // Generate OTP and send to new phone
    const otpResult = await this.otpService.generate(newPhone, OtpPurpose.PHONE_CHANGE);
    if (!otpResult.ok) {
      return otpResult;
    }

    return OK({ message: 'Verification code sent to your new phone number' });
  }

  async verifyPhoneChange(userId: string, otp: string): Promise<Result<User>> {
    const userResult = await this.findById(userId);
    if (!userResult.ok) {
      return userResult;
    }

    const user = userResult.value;
    if (!user.pendingPhone) {
      return ERR(
        new DomainException(UserErrorCodes.BAD_REQUEST, 'No pending phone change request'),
      );
    }

    // Verify OTP
    const otpResult = await this.otpService.verify(
      user.pendingPhone,
      otp,
      OtpPurpose.PHONE_CHANGE,
    );
    if (!otpResult.ok) {
      return otpResult;
    }

    // Apply phone change
    const updatedUser = await this.userRepository.update(userId, {
      phone: user.pendingPhone,
      pendingPhone: undefined,
    });

    return OK(updatedUser);
  }
}
