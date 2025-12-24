import { Device } from '@shared/database/entities';

export interface IDeviceRepository {
  findById(id: string): Promise<Device | null>;
  findByDeviceId(deviceId: string): Promise<Device | null>;
  findByUserId(userId: string): Promise<Device[]>;
  create(data: Partial<Device>): Promise<Device>;
  update(id: string, data: Partial<Device>): Promise<Device>;
  deactivate(id: string): Promise<void>;
}

export const DEVICE_REPOSITORY = Symbol('DEVICE_REPOSITORY');
