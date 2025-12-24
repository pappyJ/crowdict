import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { User } from '../user/user.entity';

export const DevicePlatform = {
  IOS: 'ios',
  ANDROID: 'android',
} as const;

export type DevicePlatform = (typeof DevicePlatform)[keyof typeof DevicePlatform];

@Entity('devices')
export class Device extends BaseEntity {
  @Column({ type: 'uuid', name: 'user_id' })
  @Index()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 255, unique: true, name: 'device_id' })
  @Index()
  deviceId: string;

  @Column({ type: 'varchar', length: 100, name: 'device_name' })
  deviceName: string;

  @Column({ type: 'varchar', length: 20 })
  platform: DevicePlatform;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'os_version' })
  osVersion?: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'app_version' })
  appVersion?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'push_token' })
  pushToken?: string;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;

  @Column({ type: 'timestamp', name: 'last_active_at' })
  lastActiveAt: Date;
}
