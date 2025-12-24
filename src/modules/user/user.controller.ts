import { Body, Controller, Get, Inject, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AssertValue, CtrlOKResponse } from '@common';
import { JwtAuthGuard, CurrentUser, JwtUser, Public } from '@modules/auth';
import { IUserService, USER_SERVICE } from './interfaces';
import {
  ChangeEmailDto,
  ChangePasswordDto,
  ChangePhoneDto,
  CheckAvailabilityDto,
  UpdateProfileDto,
  VerifyEmailChangeDto,
  VerifyPhoneChangeDto,
} from './dto/request';
import { AvailabilityResponseDto, UserResponseDto } from './dto/response';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(
    @Inject(USER_SERVICE)
    private readonly userService: IUserService,
  ) {}

  // Availability check endpoints (public)
  @Public()
  @Get('check/username')
  async checkUsernameAvailability(@Query() dto: CheckAvailabilityDto) {
    const available = await this.userService.isUsernameAvailable(dto.value);
    return CtrlOKResponse(AvailabilityResponseDto.from(available));
  }

  @Public()
  @Get('check/email')
  async checkEmailAvailability(@Query() dto: CheckAvailabilityDto) {
    const available = await this.userService.isEmailAvailable(dto.value);
    return CtrlOKResponse(AvailabilityResponseDto.from(available));
  }

  @Public()
  @Get('check/phone')
  async checkPhoneAvailability(@Query() dto: CheckAvailabilityDto) {
    const available = await this.userService.isPhoneAvailable(dto.value);
    return CtrlOKResponse(AvailabilityResponseDto.from(available));
  }

  // Profile endpoints
  @Get('me')
  async getProfile(@CurrentUser() user: JwtUser) {
    const result = await this.userService.findById(user.userId);
    const userEntity = AssertValue(result);
    return CtrlOKResponse(UserResponseDto.fromEntity(userEntity));
  }

  @Patch('me')
  async updateProfile(
    @CurrentUser() user: JwtUser,
    @Body() dto: UpdateProfileDto,
  ) {
    const result = await this.userService.updateProfile(user.userId, dto);
    const userEntity = AssertValue(result);
    return CtrlOKResponse(UserResponseDto.fromEntity(userEntity));
  }

  @Post('me/change-password')
  async changePassword(
    @CurrentUser() user: JwtUser,
    @Body() dto: ChangePasswordDto,
  ) {
    const result = await this.userService.changePassword(
      user.userId,
      dto.currentPassword,
      dto.newPassword,
    );
    AssertValue(result);
    return CtrlOKResponse({ message: 'Password changed successfully' });
  }

  // Email change endpoints
  @Post('me/change-email')
  async initiateEmailChange(
    @CurrentUser() user: JwtUser,
    @Body() dto: ChangeEmailDto,
  ) {
    const result = await this.userService.initiateEmailChange(user.userId, dto.newEmail);
    return CtrlOKResponse(AssertValue(result));
  }

  @Post('me/verify-email')
  async verifyEmailChange(
    @CurrentUser() user: JwtUser,
    @Body() dto: VerifyEmailChangeDto,
  ) {
    const result = await this.userService.verifyEmailChange(user.userId, dto.otp);
    const userEntity = AssertValue(result);
    return CtrlOKResponse(UserResponseDto.fromEntity(userEntity));
  }

  // Phone change endpoints
  @Post('me/change-phone')
  async initiatePhoneChange(
    @CurrentUser() user: JwtUser,
    @Body() dto: ChangePhoneDto,
  ) {
    const result = await this.userService.initiatePhoneChange(user.userId, dto.newPhone);
    return CtrlOKResponse(AssertValue(result));
  }

  @Post('me/verify-phone')
  async verifyPhoneChange(
    @CurrentUser() user: JwtUser,
    @Body() dto: VerifyPhoneChangeDto,
  ) {
    const result = await this.userService.verifyPhoneChange(user.userId, dto.otp);
    const userEntity = AssertValue(result);
    return CtrlOKResponse(UserResponseDto.fromEntity(userEntity));
  }
}
