import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device } from '@shared/database/entities';
import { IDeviceRepository } from '../interfaces/repositories';

@Injectable()
export class DeviceRepository implements IDeviceRepository {
  constructor(
    @InjectRepository(Device)
    private readonly repository: Repository<Device>,
  ) {}

  async findById(id: string): Promise<Device | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByDeviceId(deviceId: string): Promise<Device | null> {
    return this.repository.findOne({ where: { deviceId } });
  }

  async findByUserId(userId: string): Promise<Device[]> {
    return this.repository.find({
      where: { userId, isActive: true },
      order: { lastActiveAt: 'DESC' },
    });
  }

  async create(data: Partial<Device>): Promise<Device> {
    const device = this.repository.create(data);
    return this.repository.save(device);
  }

  async update(id: string, data: Partial<Device>): Promise<Device> {
    await this.repository.update(id, data);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error('Device not found after update');
    }
    return updated;
  }

  async deactivate(id: string): Promise<void> {
    await this.repository.update(id, { isActive: false });
  }
}
