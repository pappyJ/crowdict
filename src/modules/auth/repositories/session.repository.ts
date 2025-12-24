import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthSession } from '@shared/database/entities';
import { ISessionRepository } from '../interfaces/repositories';

@Injectable()
export class SessionRepository implements ISessionRepository {
  constructor(
    @InjectRepository(AuthSession)
    private readonly repository: Repository<AuthSession>,
  ) {}

  async findById(id: string): Promise<AuthSession | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByRefreshTokenHash(hash: string): Promise<AuthSession | null> {
    return this.repository.findOne({ where: { refreshTokenHash: hash } });
  }

  async findActiveByUserId(userId: string): Promise<AuthSession[]> {
    return this.repository.find({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async create(data: Partial<AuthSession>): Promise<AuthSession> {
    const session = this.repository.create(data);
    return this.repository.save(session);
  }

  async update(id: string, data: Partial<AuthSession>): Promise<AuthSession> {
    await this.repository.update(id, data);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error('Session not found after update');
    }
    return updated;
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.repository.update(
      { userId, isActive: true },
      { isActive: false, revokedAt: new Date() },
    );
  }
}
