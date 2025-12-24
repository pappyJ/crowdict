import { Body, Controller, Inject, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AssertValue, CtrlOKResponse } from '@common';
import { AUTH_SERVICE, IAuthService, ISessionService, SESSION_SERVICE } from './interfaces';
import {
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
  ResendOtpDto,
  VerifyOtpDto,
  AuthResponseDto,
} from './dto';
import { JwtAuthGuard } from './guards';
import { CurrentUser, Public } from './decorators';
import { JwtUser } from './strategies';

@Controller('auth')
@UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(
    @Inject(AUTH_SERVICE)
    private readonly authService: IAuthService,
    @Inject(SESSION_SERVICE)
    private readonly sessionService: ISessionService,
  ) {}

  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const result = await this.authService.register(dto);
    return CtrlOKResponse(AssertValue(result));
  }

  @Public()
  @Post('register/verify')
  async verifyRegistration(@Body() dto: VerifyOtpDto) {
    const result = await this.authService.verifyRegistration(dto.phone, dto.otp);
    const { user, tokens } = AssertValue(result);
    return CtrlOKResponse(
      AuthResponseDto.from(user, tokens.accessToken, tokens.refreshToken),
    );
  }

  @Public()
  @Post('register/resend')
  async resendOtp(@Body() dto: ResendOtpDto) {
    const result = await this.authService.resendOtp(dto.phone);
    return CtrlOKResponse(AssertValue(result));
  }

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const sessionInfo = {
      ipAddress: req.ip || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    };

    const result = await this.authService.login(dto, sessionInfo);
    const { user, tokens } = AssertValue(result);
    return CtrlOKResponse(
      AuthResponseDto.from(user, tokens.accessToken, tokens.refreshToken),
    );
  }

  @Public()
  @Post('refresh')
  async refreshTokens(@Body() dto: RefreshTokenDto) {
    const result = await this.sessionService.refreshTokens(dto.refreshToken);
    const tokens = AssertValue(result);
    return CtrlOKResponse(tokens);
  }

  @Post('logout')
  async logout(@CurrentUser() user: JwtUser) {
    const result = await this.authService.logout(user.sessionId);
    AssertValue(result);
    return CtrlOKResponse({ message: 'Logged out successfully' });
  }

  @Post('logout-all')
  async logoutAll(@CurrentUser() user: JwtUser) {
    const result = await this.authService.logoutAll(user.userId);
    AssertValue(result);
    return CtrlOKResponse({ message: 'All sessions logged out successfully' });
  }
}
