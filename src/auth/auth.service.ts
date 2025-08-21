// src/auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto, ChangePasswordDto } from './dto/';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private refreshTokens = new Map<
    string,
    { userId: number; expiresAt: Date }
  >();

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByUsername(loginDto.username);

    if (
      !user ||
      !(await this.usersService.validatePassword(
        loginDto.password,
        user.password,
      ))
    ) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const tokens = await this.generateTokens(user);

    return {
      user: this.excludePassword(user),
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
    };
  }

  async register(registerDto: RegisterDto) {
    // Verificar si el usuario ya existe
    const existingUser = await this.usersService.findByUsername(
      registerDto.username,
    );
    if (existingUser) {
      throw new ConflictException('El nombre de usuario ya existe');
    }

    const existingEmail = await this.usersService.findByEmail(
      registerDto.email,
    );
    if (existingEmail) {
      throw new ConflictException('El email ya está registrado');
    }

    const user = await this.usersService.create(registerDto);

    return {
      message: 'Usuario registrado exitosamente',
      user: this.excludePassword(user),
    };
  }

  async refreshToken(refreshToken: string) {
    const tokenData = this.refreshTokens.get(refreshToken);

    if (!tokenData || tokenData.expiresAt < new Date()) {
      this.refreshTokens.delete(refreshToken);
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const user = await this.usersService.findById(tokenData.userId);
    const tokens = await this.generateTokens(user);

    // Eliminar el refresh token usado
    this.refreshTokens.delete(refreshToken);

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
    };
  }

  async logout(refreshToken?: string) {
    if (refreshToken) {
      this.refreshTokens.delete(refreshToken);
    }
    return { message: 'Logout exitoso' };
  }

  async verifyToken(user: User) {
    return {
      valid: true,
      user: this.excludePassword(user),
    };
  }

  async getUserProfile(userId: number) {
    const user = await this.usersService.findById(userId);
    return this.excludePassword(user);
  }

  async updateUserProfile(userId: number, updateData: Partial<User>) {
    const user = await this.usersService.update(userId, updateData);
    return this.excludePassword(user);
  }

  async changePassword(userId: number, changePasswordDto: ChangePasswordDto) {
    const user = await this.usersService.findById(userId);

    const isCurrentPasswordValid = await this.usersService.validatePassword(
      changePasswordDto.current_password,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Contraseña actual incorrecta');
    }

    const hashedNewPassword = await bcrypt.hash(
      changePasswordDto.new_password,
      10,
    );
    await this.usersService.update(userId, { password: hashedNewPassword });

    return { message: 'Contraseña actualizada exitosamente' };
  }

  private async generateTokens(user: User) {
    const payload = { sub: user.id, username: user.username };

    const access_token = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });

    const refresh_token = this.generateRefreshToken();

    // Guardar refresh token (expires en 7 días)
    this.refreshTokens.set(refresh_token, {
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return { access_token, refresh_token };
  }

  private generateRefreshToken(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }

  private excludePassword(user: User) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
