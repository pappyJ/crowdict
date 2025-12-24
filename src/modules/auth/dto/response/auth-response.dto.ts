import { User, UserStatus } from '@shared/database/entities';

export class TokensResponseDto {
  accessToken: string;
  refreshToken: string;
}

export class AuthUserDto {
  id: string;
  phone: string;
  email?: string;
  username?: string;
  status: UserStatus;
  phoneVerified: boolean;
  emailVerified: boolean;

  static fromEntity(user: User): AuthUserDto {
    const dto = new AuthUserDto();
    dto.id = user.id;
    dto.phone = user.phone;
    dto.email = user.email;
    dto.username = user.username;
    dto.status = user.status;
    dto.phoneVerified = user.phoneVerified;
    dto.emailVerified = user.emailVerified;
    return dto;
  }
}

export class AuthResponseDto {
  user: AuthUserDto;
  tokens: TokensResponseDto;

  static from(user: User, accessToken: string, refreshToken: string): AuthResponseDto {
    const dto = new AuthResponseDto();
    dto.user = AuthUserDto.fromEntity(user);
    dto.tokens = { accessToken, refreshToken };
    return dto;
  }
}

export class MessageResponseDto {
  message: string;
}
