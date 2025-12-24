import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Otp, OtpPurpose } from '@shared/database/entities';
import { IOtpRepository } from '../interfaces/repositories';

@Injectable()
export class OtpRepository implements IOtpRepository {
  constructor(
    @InjectRepository(Otp)
    private readonly repository: Repository<Otp>,
  ) {}

  async findById(id: string): Promise<Otp | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findLatestByPhoneAndPurpose(phone: string, purpose: OtpPurpose): Promise<Otp | null> {
    return this.repository.findOne({
      where: { phone, purpose, isUsed: false },
      order: { createdAt: 'DESC' },
    });
  }

  async findLatestByEmailAndPurpose(email: string, purpose: OtpPurpose): Promise<Otp | null> {
    return this.repository.findOne({
      where: { email, purpose, isUsed: false },
      order: { createdAt: 'DESC' },
    });
  }

  async create(data: Partial<Otp>): Promise<Otp> {
    const otp = this.repository.create(data);
    return this.repository.save(otp);
  }

  async update(id: string, data: Partial<Otp>): Promise<Otp> {
    await this.repository.update(id, data);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error('OTP not found after update');
    }
    return updated;
  }

  async invalidateByPhoneAndPurpose(phone: string, purpose: OtpPurpose): Promise<void> {
    await this.repository.update(
      { phone, purpose, isUsed: false },
      { isUsed: true },
    );
  }

  async invalidateByEmailAndPurpose(email: string, purpose: OtpPurpose): Promise<void> {
    await this.repository.update(
      { email, purpose, isUsed: false },
      { isUsed: true },
    );
  }
}
