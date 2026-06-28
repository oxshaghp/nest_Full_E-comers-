import { Body, Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dto';
import { AuthResponseDto } from './dto/auth-responseDto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  //   Register a new user
  async registerUser(@Body() registerDto: AuthDto): Promise<AuthResponseDto> {
    return await this.authService.registerUser(registerDto);
  }
}
