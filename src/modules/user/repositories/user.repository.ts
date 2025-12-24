import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { User } from '@shared/database/entities';
import { IUserRepository } from '../interfaces/repositories';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.repository.findOne({ where: { phone } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.repository.findOne({ where: { username } });
  }

  async create(data: Partial<User>): Promise<User> {
    const user = this.repository.create(data);
    return this.repository.save(user);
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    await this.repository.update(id, data);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error('User not found after update');
    }
    return updated;
  }

  async save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async existsByUsername(username: string, excludeId?: string): Promise<boolean> {
    const whereClause: Record<string, unknown> = { username };
    if (excludeId) {
      whereClause.id = Not(excludeId);
    }
    const count = await this.repository.count({ where: whereClause });
    return count > 0;
  }

  async existsByEmail(email: string, excludeId?: string): Promise<boolean> {
    const whereClause: Record<string, unknown> = { email };
    if (excludeId) {
      whereClause.id = Not(excludeId);
    }
    const count = await this.repository.count({ where: whereClause });
    return count > 0;
  }

  async existsByPhone(phone: string, excludeId?: string): Promise<boolean> {
    const whereClause: Record<string, unknown> = { phone };
    if (excludeId) {
      whereClause.id = Not(excludeId);
    }
    const count = await this.repository.count({ where: whereClause });
    return count > 0;
  }
}
