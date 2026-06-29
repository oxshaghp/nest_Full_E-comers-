import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { AuthDto, RegisterDto } from './dto';
import { AuthResponseDto } from './dto/auth-responseDto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async registerUser(
    @Body() registerDto: RegisterDto,
  ): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() authDto: AuthDto): Promise<AuthResponseDto> {
    return this.authService.login(authDto);
  }

  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  async refresh(
    @Req() req: Request & { user: { userId: string; email: string } },
  ): Promise<AuthResponseDto> {
    return this.authService.refreshTokens(req.user.userId, req.user.email);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  getProfile(@Req() req: Request & { user: unknown }) {
    return req.user;
  }
}
