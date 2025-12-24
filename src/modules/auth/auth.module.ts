import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthSession, Device, Otp } from '@shared/database/entities';
import { ConfigModule, ConfigService } from '@config';
import { ConfigKey } from '@config/config.enum';
import { UserModule } from '@modules/user';
import { AuthController } from './auth.controller';
import { AuthService, OtpService, SessionService } from './domain';
import { SessionRepository, OtpRepository, DeviceRepository } from './repositories';
import { JwtStrategy } from './strategies';
import { JwtAuthGuard } from './guards';
import {
  AUTH_SERVICE,
  OTP_SERVICE,
  SESSION_SERVICE,
  SESSION_REPOSITORY,
  OTP_REPOSITORY,
  DEVICE_REPOSITORY,
} from './interfaces';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuthSession, Device, Otp]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get(ConfigKey.JWT_SECRET),
        signOptions: {
          expiresIn: `${configService.get(ConfigKey.JWT_ACCESS_TTL_MINUTES)}m`,
        },
      }),
    }),
    forwardRef(() => UserModule),
  ],
  controllers: [AuthController],
  providers: [
    // Repositories
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepository,
    },
    {
      provide: OTP_REPOSITORY,
      useClass: OtpRepository,
    },
    {
      provide: DEVICE_REPOSITORY,
      useClass: DeviceRepository,
    },
    // Services
    {
      provide: OTP_SERVICE,
      useClass: OtpService,
    },
    {
      provide: SESSION_SERVICE,
      useClass: SessionService,
    },
    {
      provide: AUTH_SERVICE,
      useClass: AuthService,
    },
    // Strategy & Guard
    JwtStrategy,
    JwtAuthGuard,
  ],
  exports: [AUTH_SERVICE, SESSION_SERVICE, OTP_SERVICE, JwtAuthGuard, JwtStrategy],
})
export class AuthModule {}
