import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { TokenService } from '../token/token.service';
import { ValidationService } from '../validation/validation.service';
import { CryptoService } from '../crypto/crypto.service';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private tokens: TokenService,
    private validation: ValidationService,
    private crypto: CryptoService,
  ) {}

  async signUp(data: { email: string; password: string; firstName: string; lastName: string }) {
    const emailCheck = this.validation.validateEmail(data.email);
    if (!emailCheck.valid) throw new BadRequestException(emailCheck.error);
    const passCheck = this.validation.validatePassword(data.password);
    if (!passCheck.valid) throw new BadRequestException(passCheck.error);
    const nameCheck = this.validation.validateName(data.firstName);
    if (!nameCheck.valid) throw new BadRequestException(nameCheck.error);

    const exists = await this.users.findByEmail(data.email);
    if (exists) throw new BadRequestException('Email already exists');

    const user = await this.users.create(data);
    const tokens = await this.tokens.generateTokens(user.id, user.email);
    return { user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name }, tokens };
  }

  async signIn(data: { email: string; password: string }) {
    const user = await this.users.findByEmail(data.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const valid = await this.users.verifyPassword(user, data.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    const tokens = await this.tokens.generateTokens(user.id, user.email);
    return { user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name }, tokens };
  }

  async refresh(refreshToken: string) {
    const data = await this.tokens.verifyRefresh(refreshToken);
    if (!data) throw new UnauthorizedException('Invalid token');
    await this.tokens.revokeRefresh(refreshToken);
    const user = await this.users.findById(data.user_id);
    return this.tokens.generateTokens(user.id, user.email);
  }

  async logout(refreshToken: string) {
    await this.tokens.revokeRefresh(refreshToken);
  }

  async getProfile(userId: number) {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');
    return { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name };
  }

  async getProfileFromToken(token: string) {
    const secret = process.env.JWT_ACCESS_SECRET || 'supersecretaccesskey32characters1';
    const payload = this.crypto.verifyJwt(token, secret);
    
    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }
    
    return this.getProfile(payload.userId);
  }

  getExpiries() {
    return this.tokens.getExpiries();
  }
}