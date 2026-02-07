import { AuthGuard } from '../auth.guard';
import { CryptoService } from '../../crypto/crypto.service';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let cryptoService: CryptoService;

  beforeEach(() => {
    cryptoService = new CryptoService();
    guard = new AuthGuard(cryptoService);
  });

  // Helper to create mock context
  const createMockContext = (cookies: any): ExecutionContext => {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          cookies,
        }),
      }),
    } as ExecutionContext;
  };

  // TABLE-DRIVEN TESTS FOR AUTH GUARD
  describe('canActivate', () => {
    const secret = process.env.JWT_ACCESS_SECRET || 'supersecretaccesskey32characters1';

    it('should throw UnauthorizedException when no token', () => {
      const context = createMockContext({});
      
      expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid token', () => {
      const context = createMockContext({ access_token: 'invalid.token.here' });
      
      expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
    });

    it('should return true for valid token', () => {
      const token = cryptoService.createJwt(
        { userId: 1, email: 'test@test.com' },
        secret,
        3600
      );
      const context = createMockContext({ access_token: token });
      
      const result = guard.canActivate(context);
      expect(result).toBe(true);
    });

    it('should attach user to request for valid token', () => {
      const payload = { userId: 1, email: 'test@test.com' };
      const token = cryptoService.createJwt(payload, secret, 3600);
      
      const request = { cookies: { access_token: token } };
      const context = {
        switchToHttp: () => ({
          getRequest: () => request,
        }),
      } as ExecutionContext;
      
      guard.canActivate(context);
      expect(request['user']).toBeDefined();
      expect(request['user'].userId).toBe(payload.userId);
    });

    // Table-driven test cases
    const testCases = [
      { cookies: {}, shouldPass: false, description: 'no cookies' },
      { cookies: { access_token: '' }, shouldPass: false, description: 'empty token' },
      { cookies: { access_token: 'invalid' }, shouldPass: false, description: 'invalid token format' },
      { cookies: { other_cookie: 'value' }, shouldPass: false, description: 'wrong cookie name' },
    ];

    testCases.forEach(({ cookies, shouldPass, description }) => {
      it(`should ${shouldPass ? 'pass' : 'fail'} for ${description}`, () => {
        const context = createMockContext(cookies);
        
        if (shouldPass) {
          expect(guard.canActivate(context)).toBe(true);
        } else {
          expect(() => guard.canActivate(context)).toThrow();
        }
      });
    });
  });
});