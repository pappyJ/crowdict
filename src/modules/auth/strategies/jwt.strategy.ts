import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@config';
import { ConfigKey } from '@config/config.enum';
import { TokenPayload } from '../interfaces';

export interface JwtUser {
  userId: string;
  sessionId: string;
  deviceId?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get(ConfigKey.JWT_SECRET),
    });
  }

  async validate(payload: TokenPayload): Promise<JwtUser> {
    return {
      userId: payload.sub,
      sessionId: payload.sid,
      deviceId: payload.did,
    };
  }
}
