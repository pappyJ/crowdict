import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class ChangePhoneDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+?[1-9]\d{6,14}$/, { message: 'Phone number must be a valid international format' })
  newPhone: string;
}

export class VerifyPhoneChangeDto {
  @IsNotEmpty()
  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, { message: 'OTP must be a 6-digit number' })
  otp: string;
}
