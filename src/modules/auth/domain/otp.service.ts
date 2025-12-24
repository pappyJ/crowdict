import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomInt } from 'crypto';
import { ERR, OK, Result } from '@common';
import { Otp, OtpPurpose } from '@shared/database/entities';
import { DomainException } from '@errors';
import { AuthErrorCodes } from '@errors/error-codes';
import { ConfigService } from '@config';
import { ConfigKey } from '@config/config.enum';
import { IOtpRepository, IOtpService, OTP_REPOSITORY } from '../interfaces';

@Injectable()
export class OtpService implements IOtpService {
  private readonly expiryMinutes: number;
  private readonly maxAttempts: number;

  constructor(
    @Inject(OTP_REPOSITORY)
    private readonly otpRepository: IOtpRepository,
    private readonly configService: ConfigService,
  ) {
    this.expiryMinutes = this.configService.getOrDefault(ConfigKey.OTP_EXPIRY_MINUTES, 10) ?? 10;
    this.maxAttempts = this.configService.getOrDefault(ConfigKey.OTP_MAX_ATTEMPTS, 3) ?? 3;
  }

  async generate(phone: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>> {
    // Invalidate any existing OTPs for this phone and purpose
    await this.otpRepository.invalidateByPhoneAndPurpose(phone, purpose);

    // Generate a 6-digit OTP
    const code = this.generateCode();
    const codeHash = this.hashCode(code);

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.expiryMinutes);

    const otp = await this.otpRepository.create({
      phone,
      codeHash,
      purpose,
      expiresAt,
      isUsed: false,
      attempts: 0,
      maxAttempts: this.maxAttempts,
    });

    // TODO: Send SMS with code
    // For now, log to console (development only)
    console.log(`[OTP] Phone: ${phone}, Code: ${code}, Purpose: ${purpose}`);

    return OK({ otp, code });
  }

  async generateForEmail(email: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>> {
    // Invalidate any existing OTPs for this email and purpose
    await this.otpRepository.invalidateByEmailAndPurpose(email, purpose);

    // Generate a 6-digit OTP
    const code = this.generateCode();
    const codeHash = this.hashCode(code);

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.expiryMinutes);

    const otp = await this.otpRepository.create({
      email,
      codeHash,
      purpose,
      expiresAt,
      isUsed: false,
      attempts: 0,
      maxAttempts: this.maxAttempts,
    });

    // TODO: Send email with code (integrate email service)
    // For now, log to console (development only)
    console.log(`[OTP] Email: ${email}, Code: ${code}, Purpose: ${purpose}`);

    return OK({ otp, code });
  }

  async verify(phone: string, code: string, purpose: OtpPurpose): Promise<Result<Otp>> {
    const otp = await this.otpRepository.findLatestByPhoneAndPurpose(phone, purpose);

    if (!otp) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'No OTP found for this phone number'),
      );
    }

    // Check if expired
    if (new Date() > otp.expiresAt) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'OTP has expired'),
      );
    }

    // Check max attempts
    if (otp.attempts >= otp.maxAttempts) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'Maximum OTP attempts exceeded'),
      );
    }

    // Verify the code
    const codeHash = this.hashCode(code);
    if (codeHash !== otp.codeHash) {
      // Increment attempts
      await this.otpRepository.update(otp.id, { attempts: otp.attempts + 1 });
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'Invalid OTP code'),
      );
    }

    // Mark as used
    const updatedOtp = await this.otpRepository.update(otp.id, { isUsed: true });

    return OK(updatedOtp);
  }

  async verifyByEmail(email: string, code: string, purpose: OtpPurpose): Promise<Result<Otp>> {
    const otp = await this.otpRepository.findLatestByEmailAndPurpose(email, purpose);

    if (!otp) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'No OTP found for this email address'),
      );
    }

    // Check if expired
    if (new Date() > otp.expiresAt) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'OTP has expired'),
      );
    }

    // Check max attempts
    if (otp.attempts >= otp.maxAttempts) {
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'Maximum OTP attempts exceeded'),
      );
    }

    // Verify the code
    const codeHash = this.hashCode(code);
    if (codeHash !== otp.codeHash) {
      // Increment attempts
      await this.otpRepository.update(otp.id, { attempts: otp.attempts + 1 });
      return ERR(
        new DomainException(AuthErrorCodes.BAD_REQUEST, 'Invalid OTP code'),
      );
    }

    // Mark as used
    const updatedOtp = await this.otpRepository.update(otp.id, { isUsed: true });

    return OK(updatedOtp);
  }

  async resend(phone: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>> {
    // Simply generate a new OTP (which also invalidates old ones)
    return this.generate(phone, purpose);
  }

  async resendForEmail(email: string, purpose: OtpPurpose): Promise<Result<{ otp: Otp; code: string }>> {
    // Simply generate a new OTP (which also invalidates old ones)
    return this.generateForEmail(email, purpose);
  }

  private generateCode(): string {
    // Generate a cryptographically secure 6-digit code
    return randomInt(100000, 999999).toString();
  }

  private hashCode(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }
}
