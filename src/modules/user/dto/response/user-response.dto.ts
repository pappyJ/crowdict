import { User, UserAddress, UserStatus } from '@shared/database/entities';

export class UserResponseDto {
  id: string;
  phone: string;
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  address?: UserAddress;
  status: UserStatus;
  phoneVerified: boolean;
  emailVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.phone = user.phone;
    dto.email = user.email;
    dto.username = user.username;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.middleName = user.middleName;
    dto.address = user.address;
    dto.status = user.status;
    dto.phoneVerified = user.phoneVerified;
    dto.emailVerified = user.emailVerified;
    dto.lastLoginAt = user.lastLoginAt;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }
}
