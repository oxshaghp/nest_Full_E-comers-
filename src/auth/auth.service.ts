import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthResponseDto } from './dto/auth-responseDto';
import { RegisterDto } from './dto';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
@Injectable()
export class AuthService {
    private readonly saltRounds = 10;
  constructor(private prisma: PrismaService, private jwtService: JwtService) {}
  //   Register a new user

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password, firstName, lastName } = registerDto;
    // Check if the user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if(existingUser) {
        throw new Error ConflictException('User with this email already exists');
  }
//   Create a new user
  try{
    const hashedPassword = await bcrypt.hash(password, this.saltRounds);
    const user = await this.prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            firstName,
            lastName
        },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            password: false,
        }
    })
    const token = await this.generateToken(user.id,user.email);
  }catch (error) {
    throw new Error('Error occurred while registering user');
  }
}
//   Generate a JWT token for the user
    private async generateToken(userId: number, email: string): Promise<{ accessToken: string; refreshToken: string }> {
        const payload = { sub: userId, email };
        const refreshToken = randomBytes(16).toString('hex');   
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, { expiresIn: '1h' }),
            this.jwtService.signAsync(payload, { expiresIn: '7d' }),
        ])
        return { accessToken, refreshToken };
    }
}
