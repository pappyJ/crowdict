import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class ResendOtpDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+?[1-9]\d{6,14}$/, {
    message: 'Phone number must be a valid international format',
  })
  phone: string;
}
