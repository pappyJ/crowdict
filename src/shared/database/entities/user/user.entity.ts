import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base.entity';

export const UserStatus = {
  PENDING_VERIFICATION: 'pending_verification',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  DEACTIVATED: 'deactivated',
} as const;

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export interface UserAddress {
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 20, unique: true })
  @Index()
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  email?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  username?: string;

  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash: string;

  // Personal info
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'first_name' })
  firstName?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'last_name' })
  lastName?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'middle_name' })
  middleName?: string;

  // Address (JSON)
  @Column({ type: 'json', nullable: true })
  address?: UserAddress;

  // Pending changes (for OTP verification flow)
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'pending_email' })
  pendingEmail?: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'pending_phone' })
  pendingPhone?: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: UserStatus.PENDING_VERIFICATION,
  })
  status: UserStatus;

  @Column({ type: 'boolean', default: false, name: 'phone_verified' })
  phoneVerified: boolean;

  @Column({ type: 'boolean', default: false, name: 'email_verified' })
  emailVerified: boolean;

  @Column({ type: 'timestamp', nullable: true, name: 'last_login_at' })
  lastLoginAt?: Date;

  @Column({ type: 'int', default: 0, name: 'failed_login_attempts' })
  failedLoginAttempts: number;

  @Column({ type: 'timestamp', nullable: true, name: 'lockout_until' })
  lockoutUntil?: Date;
}
