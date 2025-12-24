import { Result } from '@common';
import { User, UserAddress, UserStatus } from '@shared/database/entities';

export interface CreateUserData {
  phone: string;
  passwordHash: string;
  status?: UserStatus;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  username?: string;
  address?: UserAddress;
}

export interface IUserService {
  findById(id: string): Promise<Result<User>>;
  findByPhone(phone: string): Promise<Result<User>>;
  create(data: CreateUserData): Promise<Result<User>>;
  updateProfile(userId: string, data: UpdateProfileData): Promise<Result<User>>;
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<Result<void>>;
  hashPassword(password: string): Promise<string>;
  verifyPassword(password: string, hash: string): Promise<boolean>;
  updateStatus(userId: string, status: UserStatus): Promise<Result<User>>;
  incrementFailedLoginAttempts(userId: string): Promise<Result<User>>;
  resetFailedLoginAttempts(userId: string): Promise<Result<User>>;
  updateLastLogin(userId: string): Promise<Result<User>>;
  setLockout(userId: string, until: Date): Promise<Result<User>>;
  clearLockout(userId: string): Promise<Result<User>>;

  // Availability checks
  isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean>;
  isEmailAvailable(email: string, excludeUserId?: string): Promise<boolean>;
  isPhoneAvailable(phone: string, excludeUserId?: string): Promise<boolean>;

  // Email change flow
  initiateEmailChange(userId: string, newEmail: string): Promise<Result<{ message: string }>>;
  verifyEmailChange(userId: string, otp: string): Promise<Result<User>>;

  // Phone change flow
  initiatePhoneChange(userId: string, newPhone: string): Promise<Result<{ message: string }>>;
  verifyPhoneChange(userId: string, otp: string): Promise<Result<User>>;
}

export const USER_SERVICE = Symbol('USER_SERVICE');
