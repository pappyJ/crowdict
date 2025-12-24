import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import { ERR, OK, Result } from '@common';
import { AuthSession } from '@shared/database/entities';
import { DomainException } from '@errors';
import { AuthErrorCodes } from '@errors/error-codes';
import { ConfigService } from '@config';
import { ConfigKey } from '@config/config.enum';
import {
  ISessionRepository,
  ISessionService,
  SessionInfo,
  SESSION_REPOSITORY,
  TokenPair,
  TokenPayload,
} from '../interfaces';

@Injectable()
export class SessionService implements ISessionService {
  private readonly accessTtlMinutes: number;
  private readonly refreshTtlDays: number;

  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: ISessionRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.accessTtlMinutes = this.configService.get(ConfigKey.JWT_ACCESS_TTL_MINUTES);
    this.refreshTtlDays = this.configService.get(ConfigKey.JWT_REFRESH_TTL_DAYS);
  }

  async createSession(
    userId: string,
    deviceId?: string,
    sessionInfo?: SessionInfo,
  ): Promise<Result<{ session: AuthSession; tokens: TokenPair }>> {
    const refreshToken = this.generateRefreshToken();
    const refreshTokenHash = this.hashToken(refreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshTtlDays);

    const session = await this.sessionRepository.create({
      userId,
      deviceId,
      refreshTokenHash,
      expiresAt,
      isActive: true,
      ipAddress: sessionInfo?.ipAddress,
      userAgent: sessionInfo?.userAgent,
    });

    const accessToken = this.generateAccessToken({
      sub: userId,
      sid: session.id,
      did: deviceId,
    });

    return OK({
      session,
      tokens: { accessToken, refreshToken },
    });
  }

  async refreshTokens(refreshToken: string): Promise<Result<TokenPair>> {
    const refreshTokenHash = this.hashToken(refreshToken);
    const session = await this.sessionRepository.findByRefreshTokenHash(refreshTokenHash);

    if (!session) {
      return ERR(
        new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Invalid refresh token'),
      );
    }

    if (!session.isActive) {
      return ERR(
        new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Session has been revoked'),
      );
    }

    if (new Date() > session.expiresAt) {
      // Mark session as inactive
      await this.sessionRepository.update(session.id, {
        isActive: false,
        revokedAt: new Date(),
      });
      return ERR(
        new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Refresh token has expired'),
      );
    }

    // Generate new refresh token (rotation)
    const newRefreshToken = this.generateRefreshToken();
    const newRefreshTokenHash = this.hashToken(newRefreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshTtlDays);

    await this.sessionRepository.update(session.id, {
      refreshTokenHash: newRefreshTokenHash,
      expiresAt,
    });

    const accessToken = this.generateAccessToken({
      sub: session.userId,
      sid: session.id,
      did: session.deviceId,
    });

    return OK({ accessToken, refreshToken: newRefreshToken });
  }

  async revokeSession(sessionId: string): Promise<Result<void>> {
    const session = await this.sessionRepository.findById(sessionId);

    if (!session) {
      return ERR(
        new DomainException(AuthErrorCodes.RESOURCE_NOT_FOUND, 'Session not found'),
      );
    }

    await this.sessionRepository.update(sessionId, {
      isActive: false,
      revokedAt: new Date(),
    });

    return OK(undefined);
  }

  async revokeAllSessions(userId: string): Promise<Result<void>> {
    await this.sessionRepository.revokeAllByUserId(userId);
    return OK(undefined);
  }

  async validateAccessToken(token: string): Promise<Result<TokenPayload>> {
    try {
      const payload = this.jwtService.verify<TokenPayload>(token);

      // Verify session is still active
      const session = await this.sessionRepository.findById(payload.sid);
      if (!session || !session.isActive) {
        return ERR(
          new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Session is no longer active'),
        );
      }

      return OK(payload);
    } catch {
      return ERR(
        new DomainException(AuthErrorCodes.UNAUTHENTICATED, 'Invalid access token'),
      );
    }
  }

  private generateAccessToken(payload: TokenPayload): string {
    return this.jwtService.sign(payload, {
      expiresIn: `${this.accessTtlMinutes}m`,
    });
  }

  private generateRefreshToken(): string {
    return randomBytes(32).toString('hex');
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
