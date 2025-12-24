import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base.entity';

export const OtpPurpose = {
  REGISTRATION: 'registration',
  LOGIN: 'login',
  PASSWORD_RESET: 'password_reset',
  PHONE_CHANGE: 'phone_change',
  EMAIL_CHANGE: 'email_change',
} as const;

export type OtpPurpose = (typeof OtpPurpose)[keyof typeof OtpPurpose];

@Entity('otps')
export class Otp extends BaseEntity {
  @Column({ type: 'varchar', length: 20, nullable: true })
  @Index()
  phone?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @Index()
  email?: string;

  @Column({ type: 'varchar', length: 64, name: 'code_hash' })
  codeHash: string;

  @Column({ type: 'varchar', length: 20 })
  purpose: OtpPurpose;

  @Column({ type: 'timestamp', name: 'expires_at' })
  expiresAt: Date;

  @Column({ type: 'boolean', default: false, name: 'is_used' })
  isUsed: boolean;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ type: 'int', default: 3, name: 'max_attempts' })
  maxAttempts: number;
}
