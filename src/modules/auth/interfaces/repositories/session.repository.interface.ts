import { AuthSession } from '@shared/database/entities';

export interface ISessionRepository {
  findById(id: string): Promise<AuthSession | null>;
  findByRefreshTokenHash(hash: string): Promise<AuthSession | null>;
  findActiveByUserId(userId: string): Promise<AuthSession[]>;
  create(data: Partial<AuthSession>): Promise<AuthSession>;
  update(id: string, data: Partial<AuthSession>): Promise<AuthSession>;
  revokeAllByUserId(userId: string): Promise<void>;
}

export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');
