import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { CryptoService } from '../crypto/crypto.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private crypto: CryptoService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = request.cookies?.access_token;

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    const payload = this.crypto.verifyJwt(
      token,
      process.env.JWT_ACCESS_SECRET || 'supersecretaccesskey32characters1'
    );

    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    // Attach user to request
    request.user = payload;
    return true;
  }
}