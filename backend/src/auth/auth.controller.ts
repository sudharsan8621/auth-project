import { Controller, Post, Get, Body, Req, Res, HttpCode } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  // Manual cookie parser
  private parseCookies(cookieHeader: string): Record<string, string> {
    const cookies: Record<string, string> = {};
    if (!cookieHeader) return cookies;
    
    cookieHeader.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      const key = parts[0]?.trim();
      const value = parts[1]?.trim();
      if (key && value) {
        cookies[key] = value;
      }
    });
    return cookies;
  }

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const exp = this.auth.getExpiries();
    
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: exp.access * 1000,
      path: '/'
    });
    
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: exp.refresh * 1000,
      path: '/'
    });
  }

  @Post('signup')
  async signUp(@Body() body: any, @Res({ passthrough: true }) res: Response) {
    console.log('SignUp request:', body);
    const result = await this.auth.signUp(body);
    console.log('SignUp result:', result);
    this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
    return { success: true, user: result.user };
  }

  @Post('signin')
  @HttpCode(200)
  async signIn(@Body() body: any, @Res({ passthrough: true }) res: Response) {
    console.log('SignIn request:', body);
    const result = await this.auth.signIn(body);
    console.log('SignIn result:', result);
    this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
    return { success: true, user: result.user };
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookieHeader = req.headers.cookie || '';
    const cookies = this.parseCookies(cookieHeader);
    const token = cookies['refresh_token'];
    
    console.log('Refresh - cookies:', cookies);
    
    if (!token) return { success: false, error: 'No token' };
    
    const tokens = await this.auth.refresh(token);
    this.setCookies(res, tokens.accessToken, tokens.refreshToken);
    return { success: true };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookieHeader = req.headers.cookie || '';
    const cookies = this.parseCookies(cookieHeader);
    const token = cookies['refresh_token'];
    
    if (token) await this.auth.logout(token);
    
    res.clearCookie('access_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/' });
    return { success: true };
  }

  @Get('profile')
  async profile(@Req() req: Request) {
    const cookieHeader = req.headers.cookie || '';
    const cookies = this.parseCookies(cookieHeader);
    
    console.log('Profile - cookie header:', cookieHeader);
    console.log('Profile - parsed cookies:', cookies);
    
    const token = cookies['access_token'];
    
    if (!token) {
      console.log('No access token found');
      return { success: false, error: 'Not authenticated' };
    }
    
    console.log('Access token found:', token.substring(0, 30) + '...');
    
    try {
      const user = await this.auth.getProfileFromToken(token);
      console.log('Profile user:', user);
      return user;
    } catch (err) {
      console.log('Profile error:', err.message);
      return { success: false, error: 'Not authenticated' };
    }
  }
}