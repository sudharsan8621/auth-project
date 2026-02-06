import { Controller, Post, Get, Body, Req, Res, HttpCode } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { TokenService } from '../token/token.service';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private tokens: TokenService) {}

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const exp = this.auth.getExpiries();
    res.cookie('access_token', accessToken, { httpOnly: true, maxAge: exp.access * 1000, path: '/' });
    res.cookie('refresh_token', refreshToken, { httpOnly: true, maxAge: exp.refresh * 1000, path: '/' });
  }

  @Post('signup')
  async signUp(@Body() body: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.signUp(body);
    this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
    return { success: true, user: result.user };
  }

  @Post('signin')
  @HttpCode(200)
  async signIn(@Body() body: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.signIn(body);
    this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
    return { success: true, user: result.user };
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.refresh_token;
    if (!token) return { success: false, error: 'No token' };
    const tokens = await this.auth.refresh(token);
    this.setCookies(res, tokens.accessToken, tokens.refreshToken);
    return { success: true };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.refresh_token;
    if (token) await this.auth.logout(token);
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { success: true };
  }

  @Get('profile')
  async profile(@Req() req: Request) {
    const token = req.cookies?.access_token;
    if (!token) return { success: false, error: 'Not authenticated' };
    const payload = this.tokens.verifyAccess(token);
    if (!payload) return { success: false, error: 'Invalid token' };
    const user = await this.auth.getProfile(payload.userId);
    return user;
  }
}