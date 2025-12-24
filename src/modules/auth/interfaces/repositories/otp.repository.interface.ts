import { Otp, OtpPurpose } from '@shared/database/entities';

export interface IOtpRepository {
  findById(id: string): Promise<Otp | null>;
  findLatestByPhoneAndPurpose(phone: string, purpose: OtpPurpose): Promise<Otp | null>;
  findLatestByEmailAndPurpose(email: string, purpose: OtpPurpose): Promise<Otp | null>;
  create(data: Partial<Otp>): Promise<Otp>;
  update(id: string, data: Partial<Otp>): Promise<Otp>;
  invalidateByPhoneAndPurpose(phone: string, purpose: OtpPurpose): Promise<void>;
  invalidateByEmailAndPurpose(email: string, purpose: OtpPurpose): Promise<void>;
}

export const OTP_REPOSITORY = Symbol('OTP_REPOSITORY');
