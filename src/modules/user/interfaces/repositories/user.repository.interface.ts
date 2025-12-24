import { User } from '@shared/database/entities';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByPhone(phone: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(data: Partial<User>): Promise<User>;
  update(id: string, data: Partial<User>): Promise<User>;
  save(user: User): Promise<User>;
  existsByUsername(username: string, excludeId?: string): Promise<boolean>;
  existsByEmail(email: string, excludeId?: string): Promise<boolean>;
  existsByPhone(phone: string, excludeId?: string): Promise<boolean>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
