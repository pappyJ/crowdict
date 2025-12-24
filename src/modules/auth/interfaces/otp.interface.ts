import { Result } from '@common';
import { Otp, OtpPurpose } from '@shared/database/entities';

export interface IOtpService {
  generate(phone: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>>;
  generateForEmail(email: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>>;
  verify(phone: string, code: string, purpose: OtpPurpose): Promise<Result<Otp>>;
  verifyByEmail(email: string, code: string, purpose: OtpPurpose): Promise<Result<Otp>>;
  resend(phone: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>>;
  resendForEmail(email: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>>;
}

export const OTP_SERVICE = Symbol('OTP_SERVICE');
