import { Result } from '@common';
import { AuthSession } from '@shared/database/entities';

export interface TokenPayload {
  sub: string;
  sid: string;
  did?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface SessionInfo {
  ipAddress?: string;
  userAgent?: string;
}

export interface ISessionService {
  createSession(
    userId: string,
    deviceId?: string,
    sessionInfo?: SessionInfo,
  ): Promise<Result<{ session: AuthSession; tokens: TokenPair }>>;
  refreshTokens(refreshToken: string): Promise<Result<TokenPair>>;
  revokeSession(sessionId: string): Promise<Result<void>>;
  revokeAllSessions(userId: string): Promise<Result<void>>;
  validateAccessToken(token: string): Promise<Result<TokenPayload>>;
}

export const SESSION_SERVICE = Symbol('SESSION_SERVICE');
